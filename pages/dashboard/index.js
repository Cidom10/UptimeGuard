import { useEffect, useRef, useState } from 'react';
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useRouter } from 'next/navigation';
import {
    Container, Title, Button,
    Card, Group, Text, Badge,
    SimpleGrid, Loader,
    RemoveScroll, Flex,
} from '@mantine/core';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import AddMonitorModal from '../../components/modals/AddMonitorModal';
import { createMonitorDoc, getUserMonitors } from '../../firebase';


export default function DashboardPage() {
    const router = useRouter();
    const { user, loading } = useAuth();
    const [modalOpen, setModalOpen] = useState(false);
    const [monitors, setMonitors] = useState([
        { id: '1', name: 'My Portfolio', url: 'https://example.com', isUp: true },
        { id: '2', name: 'API Health', url: 'https://api.example.com', isUp: false },
        { id: '3', name: 'Admin Dashboard', url: 'https://admin.example.com', isUp: false },
    ]);

    useEffect(() => {
        if (user) {
            getUserMonitors(user).then((monitors) => {
                setMonitors(monitors);
            })
        }
    }, [user])

    const handleAddMonitor = async (newMonitor) => {
        await createMonitorDoc(user, newMonitor);
        getUserMonitors(user).then((monitors) => {
            setMonitors(monitors);
        })
    };

    if (loading) {
        return (
            <Container mt="xl" align="center">
                <Loader />
            </Container>
        );
    }

    return <RemoveScroll>
        <Navbar loadRef={loading} />
        <Flex direction={"column"} align={"center"}>
            <Title order={2} m={"xl"}>Welcome {user?.email || ""}</Title>
            <Button mb="md" onClick={() => setModalOpen(true)}>+ Add Monitor</Button>

            <AddMonitorModal
                opened={modalOpen}
                onClose={() => setModalOpen(false)}
                onAdd={handleAddMonitor}
            />

            <MonitorCards monitors={monitors} />
        </Flex>
    </RemoveScroll>;
}

let MonitorCards = ({ monitors }) => {
    let router = useRouter();
    return <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg" w={"70vw"}>
        {monitors.map((monitor) => (
            <Card key={monitor.id} shadow="sm" radius="md" p="lg" withBorder w={"100%"} h={"150"}>
                <Group position="apart">
                    <Text fw={500}>{monitor.name}</Text>
                    <Badge color={monitor.isUp ? 'green' : 'red'}>
                        {monitor.isUp ? 'UP' : 'DOWN'}
                    </Badge>
                </Group>
                <Text size="sm" mt="xs" c="dimmed" lineClamp={1}>
                    {monitor.url}
                </Text>
                <Button onClick={() => router.push(`/monitor/${monitor.slug}`)} mt="md" variant="light" fullWidth>
                    View Logs
                </Button>
            </Card>
        ))}
    </SimpleGrid>
}