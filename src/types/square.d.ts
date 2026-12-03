// types/square.d.ts

interface Window {
    Square: {
        payments: (
            applicationId: string,
            locationId: string
        ) => any;
    };
}