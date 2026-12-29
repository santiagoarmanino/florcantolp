import '../globals.css';

export const metadata = {
    title: 'Flor Rodríguez | Estudio de Canto & Música en La Plata',
    description: 'Un espacio para habitar tu voz y hacer música. Clases de canto, vocal coaching, piano, guitarra y talleres en Plaza Moreno, La Plata.',
    icons: {
        icon: '/assets/favicon.png',
        shortcut: '/assets/favicon.png',
        apple: '/assets/favicon.png',
    },
};

export default function RootLayout({ children }) {
    return (
        <html lang="es">
            <body>{children}</body>
        </html>
    );
}

