import { useEffect, useRef, useState } from 'react';
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useRouter } from 'next/navigation';
import {
    Container, Title, Button,
    Card, Group, Text, Badge,
    SimpleGrid, Loader, Modal,
    RemoveScroll, Flex,
    TextInput,
    Box,
} from '@mantine/core';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import AddMonitorModal from '../../components/modals/AddMonitorModal';
import { createMonitorDoc, getUserMonitors, deleteMonitorDoc } from '../../firebase';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';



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
    let [modalOpen, setModalOpen] = useState(false);
    let [monitor, setMonitor] = useState(null);
    let [confirmInput, setConfirmInput] = useState("");

    const handleDeleteMonitor = (monitorId, monitorName) => {
        deleteMonitorDoc(monitorId).then(() => {
            notifications.show({
                title: 'Monitor Deleted',
                message: `${monitorName} has been deleted successfully.`,
                color: 'red',
            });
        });
    }

    return <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg" w={"70vw"}>
        {monitors.map((monitor) => (
            <Card key={monitor.id} shadow="sm" radius="md" p="lg" withBorder w={"100%"} h={"150"}>
                <Flex justify={"space-between"} align="center">
                    <Text fw={500}>{monitor.name}</Text>
                    <Badge color={monitor.isUp ? 'green' : 'red'}>
                        {monitor.isUp ? 'UP' : 'DOWN'}
                    </Badge>
                </Flex>
                <Text size="sm" mt="xs" c="dimmed" lineClamp={1}>
                    {monitor.url}
                </Text>
                <Flex direction={"row"}>
                    <Button onClick={() => router.push(`/monitor/${monitor.slug}`)} mt="md" variant="light" fullWidth>
                        View Logs
                    </Button>
                    <Button onClick={() => {
                        setMonitor(monitor);
                        setModalOpen(true);
                    }} mt="md" color="red" variant="light" ml={10}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-icon lucide-trash"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                    </Button>
                    <Modal opened={modalOpen} onClose={() => setModalOpen(false)} title="Delete Monitor" centered>
                        <Text>Are you sure you want to delete the following monitor?</Text>
                        <Flex pl="md" my="md" direction={"column"} justify={"center"} bd={"1px solid blue"}>
                            <Text fw={'bold'} mt="md">{monitor?.name}</Text>
                            <Text mb="md">{monitor?.url}</Text>
                        </Flex>
                        <Text c="dimmed">This action cannot be undone.</Text>
                        <Flex justify={"space-between"} mt="md">
                            <TextInput
                                label="Type the name of the monitor to confirm"
                                placeholder={monitor?.name}
                                value={confirmInput}
                                onChange={(e) => setConfirmInput(e.target.value)}
                                error
                                c={"red"}
                            />
                        </Flex>
                        <Button disabled={monitor?.name !== confirmInput} mt="md" color="red" onClick={() => {
                            handleDeleteMonitor(monitor.id, monitor.name);
                            setModalOpen(false);
                            setConfirmInput("");
                        }}>Delete Monitor</Button>
                    </Modal>
                </Flex>
            </Card>
        ))}
    </SimpleGrid>
}