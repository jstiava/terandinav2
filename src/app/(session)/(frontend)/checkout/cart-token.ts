'use server'
import { createHash, randomBytes } from 'crypto'
import { SignJWT, jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.CART_TOKEN_SECRET!)

export interface CartTokenPayload {
    [key: string]: unknown
    cartHash: string
    cartId: string
}

export async function generateCartToken(payload: CartTokenPayload) {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setIssuer('terandina')
        .setAudience('cart-checkout')
        .setExpirationTime('10m')
        .sign(secret)
}


export async function verifyCartToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, secret, {
            algorithms: ['HS256'],
            issuer: 'terandina',
            audience: 'cart-checkout',
        })

        return payload as unknown as CartTokenPayload
    } catch {
        return null
    }
}
