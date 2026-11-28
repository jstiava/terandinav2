import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const configPath = ts.findConfigFile(process.cwd(), ts.sys.fileExists, 'tsconfig.json')
const config = configPath
    ? ts.readConfigFile(configPath, ts.sys.readFile)
    : null

const compilerOptions = config?.config
    ? ts.parseJsonConfigFileContent(config.config, ts.sys, path.dirname(configPath)).options
    : {}

function resolveModule(source, filename) {
    return ts.resolveModuleName(
        source,
        filename,
        compilerOptions,
        ts.sys
    ).resolvedModule?.resolvedFileName
}

function hasUseServerDirective(filename) {
    if (!filename || !fs.existsSync(filename)) return false

    const source = fs.readFileSync(filename, 'utf8')
    const parsed = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true)

    return parsed.statements.some(statement =>
        ts.isExpressionStatement(statement) &&
        ts.isStringLiteral(statement.expression) &&
        statement.expression.text === 'use server'
    )
}

module.exports = {
    meta: {
        type: 'problem',
        docs: {
            description: 'Warn when Server Actions are called directly in Client Components'
        },
        schema: [],
        messages: {
            directCall: "Server Action '{{name}}' is called directly inside a Client Component."
        }
    },

    create(context) {
        const filename = context.filename || context.getFilename()

        let isClient = false
        const serverImports = new Map()

        return {
            Program(node) {
                isClient = node.body.some(statement =>
                    statement.type === 'ExpressionStatement' &&
                    statement.expression.type === 'Literal' &&
                    statement.expression.value === 'use client'
                )

                if (!isClient) return

                for (const statement of node.body) {
                    if (statement.type !== 'ImportDeclaration') continue

                    const resolved = resolveModule(statement.source.value, filename)

                    if (!hasUseServerDirective(resolved)) continue

                    for (const specifier of statement.specifiers) {
                        if (specifier.type === 'ImportSpecifier') {
                            serverImports.set(specifier.local.name, {
                                name: specifier.imported.name || specifier.imported.value
                            })
                        }
                    }
                }
            },

            CallExpression(node) {
                if (!isClient || node.callee.type !== 'Identifier') return

                const imported = serverImports.get(node.callee.name)

                if (!imported) return

                context.report({
                    node,
                    messageId: 'directCall',
                    data: { name: imported.name }
                })
            }
        }
    }
}
