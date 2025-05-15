
import { Flex, Title, Button, useMantineTheme, Group, Anchor } from '@mantine/core';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { useEffect } from 'react';

export default function Navbar() {
    const theme = useMantineTheme();
    const router = useRouter();
    const { user, loading } = useAuth();

    useEffect(() => {
        if (loading) return;
        if (!user) {
            router.push('/login');
        }
        console.log(user);

    }, [])

    const handleLogout = async () => {
        await auth.signOut();
        router.push('/login');
    };

    return <Flex w={"100vw"} justify={"space-between"} align={"center"} p={20}
        style={{ boxShadow: "0 2px 4px 0 rgba(0, 0, 0, 0.6)" }}
    >
        <Group>
            <Title order={3} style={{ cursor: 'pointer' }} onClick={() => router.push('/')}>StatusTrackr</Title>
            <Group style={{ borderLeft: `1px solid ${theme.colors.gray[4]}`, paddingLeft: theme.spacing.sm }}>
                <Anchor href={"/dashboard"}>Dashboard</Anchor>
            </Group>
        </Group>
        <Button variant="outline" onClick={handleLogout}>Log Out</Button>
    </Flex >
}