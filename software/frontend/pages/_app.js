import '../styles/globals.css'
import 'react-loading-skeleton/dist/skeleton.css'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'react-hot-toast'

function MyApp({ Component, pageProps }) {
    return (
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <Component {...pageProps} />
            <Toaster position="bottom-right" toastOptions={{
                style: {
                    background: '#1e293b',
                    color: '#fff',
                },
            }} />
        </ThemeProvider>
    )
}

export default MyApp
