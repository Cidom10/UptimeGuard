// /app/signup/page.js
'use client';

import { TextInput, PasswordInput, Button, Title, Paper, Text, Space } from '@mantine/core';
import { useEffect, useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, createUserDoc } from '../../firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [cPassword, setCPassword] = useState('');
    const [passMatch, setPassMatch] = useState(false);
    const [emailValid, setEmailValid] = useState(false);
    const [error, setError] = useState(null);
    const router = useRouter();

    const handleSignup = async () => {
        try {
            if (name === "") {
                setError("Please enter your name!");
                return;
            } else if (password.length < 6) {
                setError("Password must be at least 6 characters long!");
                return;
            } else if (!emailValid) {
                setError("Please enter a valid email address!");
                return;
            }
            await createUserWithEmailAndPassword(auth, email, password);
            await createUserDoc(auth.currentUser);
            router.push('/dashboard');
        } catch (err) {
            if (err.code == "auth/email-already-in-use") setError("Email already in use! Please log in.");
            else setError(err.message);
        }
    };

    useEffect(() => { setPassMatch(password === cPassword) }, [password, cPassword]);
    useEffect(() => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        setEmailValid(emailRegex.test(email));
    }, [email]);

    return (
        <Paper shadow="md" radius="md" p="xl" withBorder maw={400} mx="auto" mt={60}>
            <Title order={2} mb="md" align="center">Sign Up</Title>

            <TextInput label="Full Name" value={name} onChange={(e) => setName(e.target.value)} mt="md" />
            <Space h="sm" />

            <TextInput label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />

            <PasswordInput label="Password" value={password} onChange={(e) => setPassword(e.target.value)} mt="md" />
            <PasswordInput label="Confirm Password" value={cPassword} onChange={(e) => setCPassword(e.target.value)} mt="md" />
            {!passMatch && <Text c="red" size="sm" mt="xs">Passwords do not match</Text>}

            <Button fullWidth mt="xl" onClick={handleSignup} disabled={!passMatch}>Sign Up</Button>
            {error && <p style={{ color: 'red', marginTop: 10 }}>{error}</p>}
            <Space h="sm" />
            <Text>Already have an account? <Link href={"/login"} >Log in here</Link></Text>
        </Paper>
    );
}
