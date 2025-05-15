import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/charts/styles.css';

import Head from 'next/head';
import { MantineProvider } from '@mantine/core';
import { theme } from '../theme';
import { useMantineColorScheme } from '@mantine/core';
import { AuthProvider } from '../context/AuthContext';
import { Notifications } from '@mantine/notifications';

export default function App({ Component, pageProps }) {

    return (
        <MantineProvider theme={theme} forceColorScheme='dark'>
            <AuthProvider>

                <Head>
                    <title>Mantine Template</title>
                    <meta
                        name="viewport"
                        content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no"
                    />
                    <link rel="shortcut icon" href="/favicon.svg" />
                </Head>
                <Notifications />
                <Component {...pageProps} />
            </AuthProvider>
        </MantineProvider>
    );
}
