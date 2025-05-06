import { Button, Flex, Space, Text, Title } from '@mantine/core';
import { Welcome } from '../components/Welcome/Welcome';
import { useRouter } from 'next/router';

export default function HomePage() {
    let router = useRouter();
    return (
        <Flex w={"100vw"} h={"100vh"} justify={"center"} align={"center"} direction={"column"}>
            <Title>Landing page</Title>
            <Space h={"xl"} />
            <Button onClick={() => router.push("/login")}>Go to Login page</Button>
        </Flex>
    );
}
