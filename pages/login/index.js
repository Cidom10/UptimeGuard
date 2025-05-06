import { TextInput, PasswordInput, Button, Title, Paper, Text, Space, Flex } from '@mantine/core';
import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const router = useRouter();

    const handleLogin = async () => {
        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.push('/dashboard');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <Paper shadow="md" radius="md" p="xl" withBorder maw={400} mx="auto" mt={60}>
            <Title order={2} mb="md" align="center">Log In</Title>
            <TextInput label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <PasswordInput label="Password" value={password} onChange={(e) => setPassword(e.target.value)} mt="md" />
            {error && <p style={{ color: 'red', marginTop: 10 }}>{error}</p>}
            <Button fullWidth mt="xl" onClick={handleLogin}>Log In</Button>
            <Space h="sm" />
            <Flex justify="space-between">
                <>
                    <Flex direction="column">
                        New user? <br />
                        <Link href={"/signup"}>Create an account</Link>
                    </Flex>
                </>
                <>
                    <Flex direction="column">
                        <Space h={25} />
                        <Link href={"/forgot-password"}>Forgot password?</Link>
                    </Flex>
                </>
            </Flex>
        </Paper>
    );
}
