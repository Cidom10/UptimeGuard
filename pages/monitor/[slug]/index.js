import { useEffect, useState } from 'react';
import { db } from '../../../firebase';
import { collection, query, where, orderBy, getDocs, addDoc } from 'firebase/firestore';
import {
    Container,
    Title,
    Table,
    Loader,
    Text,
    Badge,
    Group,
    Paper,
    Stack,
    RemoveScroll,
    Center,
    ScrollArea,
    Flex,
    Grid,
    Switch,
    SegmentedControl,
    TextInput,
    Button,
} from '@mantine/core';
import { useRouter } from 'next/router';
import Navbar from '../../../components/Navbar';
// import { LineChart } from '@mantine/charts';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'

export default function MonitorLogsPage() {
    let router = useRouter();
    const slugURI = router.query.slug || null;
    const [monitor, setMonitor] = useState(null);
    const [logs, setLogs] = useState([]);
    const [responseTimeData, setResponseTimeData] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uptime, setUptime] = useState(null);
    const [uptime24h, setUptime24h] = useState(null);
    const [uptime7d, setUptime7d] = useState(null);
    const [uptime30d, setUptime30d] = useState(null);
    const [trendControl, setTrendControl] = useState("Logs");
    const [incidentInput, setIncidentInput] = useState('');
    const [incidents, setIncidents] = useState([]);

    const fetchIncidents = async (id) => {
        const ref = collection(db, 'INCIDENTS');
        const q = query(ref, where('monitorId', '==', id), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        setIncidents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    useEffect(() => {
        const fetchMonitor = async (slug) => {
            const monitorRef = collection(db, 'MONITORS');
            const q = query(monitorRef, where('slug', '==', slug));
            const snapshot = await getDocs(q);
            if (snapshot.empty) {
                router.push('/dashboard');
            }
            const doc = snapshot.docs[0];
            const monitor = { id: doc.id, ...doc.data() };
            setMonitor(monitor);
            return monitor;
        };
        const fetchLogs = async (id) => {
            const logsRef = collection(db, 'MONITOR_LOGS');
            const q = query(logsRef, where('monitorId', '==', id), orderBy('timestamp', 'desc'));
            const snapshot = await getDocs(q);
            const fetchedLogs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            setLogs(fetchedLogs);

            setResponseTimeData(fetchedLogs
                .slice(0, 100)
                .reverse()
                .map((log) => ({
                    x: log.timestamp?.toDate().toLocaleTimeString() ?? '',
                    y: log.responseTime ?? 0,
                })));

            // Calculate uptime %
            if (fetchedLogs.length > 0) {
                const upCount = fetchedLogs.filter((log) => log.isUp).length;
                const percent = (upCount / fetchedLogs.length) * 100;
                setUptime(percent.toFixed(2));
            } else {
                setUptime(null);
            }

            const now = Date.now();
            const logs24h = fetchedLogs.filter(log => log.timestamp?.toDate?.() > new Date(now - 24 * 60 * 60 * 1000));
            const logs7d = fetchedLogs.filter(log => log.timestamp?.toDate?.() > new Date(now - 7 * 24 * 60 * 60 * 1000));
            const logs30d = fetchedLogs.filter(log => log.timestamp?.toDate?.() > new Date(now - 30 * 24 * 60 * 60 * 1000));

            const getPct = (subset) => {
                const up = subset.filter(l => l.isUp).length;
                return subset.length ? ((up / subset.length) * 100).toFixed(2) : '—';
            };

            setUptime24h(getPct(logs24h));
            setUptime7d(getPct(logs7d));
            setUptime30d(getPct(logs30d));

            setLoading(false);
        };
        const fetchAlerts = async (id) => {
            const alertsRef = collection(db, 'ALERTS');
            const q = query(alertsRef, where('monitorId', '==', id), orderBy('sentAt', 'desc'));
            const snapshot = await getDocs(q);
            const fetchedAlerts = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            setAlerts(fetchedAlerts);
        };

        if (!slugURI) return;

        (async () => {
            const monitor = await fetchMonitor(slugURI);
            if (monitor && monitor.id) {
                await fetchLogs(monitor.id);
                await fetchAlerts(monitor.id);
                await fetchIncidents(monitor.id);
            }
        })();
    }, [slugURI]);

    const submitIncident = async () => {
        if (!incidentInput.trim()) return;
        const newIncident = {
            monitorId: monitor.id,
            message: incidentInput.trim(),
            createdAt: new Date()
        };
        const ref = collection(db, 'INCIDENTS');
        await addDoc(ref, newIncident);
        setIncidentInput('');
        await fetchIncidents(monitor.id);
    };

    return <>
        <Navbar />
        <Flex direction={"column"} justify={"center"} w={"100vw"}>
            <Flex direction={"column"} align={"center"}>
                <Title mt="xl" mb={"xs"}>{monitor?.name || ""} </Title>
                <Text mb={"sm"}>{monitor?.url || ""}</Text>
            </Flex>
            {loading ? (
                <Loader />
            ) : (
                <Grid gutter="xl" w={"75vw"} mx={"auto"}>
                    {/* Stats and logs table */}
                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <Paper shadow="xs" p="md" mb="lg" withBorder>
                            <Stack>
                                <Group position="apart">
                                    <Text fw={500}>Total Checks:</Text>
                                    <Text>{logs?.length || ""}</Text>
                                </Group>
                                {/* <Group position="apart">
                                    <Text fw={500}>Uptime %:</Text>
                                    <Text>{uptime !== null ? `${uptime}%` : '—'}</Text>
                                </Group> */}
                                <Group position="apart">
                                    <Text fw={500}>Last Checked:</Text>
                                    <Text>{logs[0]?.timestamp?.toDate().toLocaleString() ?? '—'}</Text>
                                </Group>
                            </Stack>
                        </Paper>
                        <Paper shadow="xs" p="md" mb="lg" withBorder>
                            <Group grow>
                                <Stack spacing={4}>
                                    <Text size="sm" c="dimmed">Uptime (24h)</Text>
                                    <Text fw={500}>{uptime24h}%</Text>
                                </Stack>
                                <Stack spacing={4}>
                                    <Text size="sm" c="dimmed">Uptime (7d)</Text>
                                    <Text fw={500}>{uptime7d}%</Text>
                                </Stack>
                                <Stack spacing={4}>
                                    <Text size="sm" c="dimmed">Uptime (30d)</Text>
                                    <Text fw={500}>{uptime30d}%</Text>
                                </Stack>
                            </Group>
                        </Paper>
                        <Paper shadow="xs" p="md" mb="lg" withBorder>
                            <Flex justify="space-between" mb="md" align="center">
                                <Title h={"100%"} order={4} >Response Time Trend</Title>
                                <SegmentedControl value={trendControl} onChange={setTrendControl} data={["Logs", "Chart"]} color={"blue"} />
                            </Flex>
                            {trendControl === "Logs" ? (
                                <ScrollArea h={300}>
                                    <Table striped>
                                        <Table.Thead>
                                            <Table.Tr>
                                                <Table.Th>Time</Table.Th>
                                                <Table.Th>Response Time (ms)</Table.Th>
                                                <Table.Th>Status</Table.Th>
                                            </Table.Tr>
                                        </Table.Thead>
                                        <Table.Tbody>
                                            {logs.slice(0, 20).map((log) => (
                                                <Table.Tr key={log.id}>
                                                    <Table.Td>{log.timestamp?.toDate().toLocaleString([], { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</Table.Td>
                                                    <Table.Td>{log.responseTime ?? 'N/A'}</Table.Td>
                                                    <Table.Td>
                                                        <Badge color={log.isUp ? 'green' : 'red'}>
                                                            {log.isUp ? 'UP' : 'DOWN'}
                                                        </Badge>
                                                    </Table.Td>
                                                </Table.Tr>
                                            ))}
                                        </Table.Tbody>
                                    </Table>
                                </ScrollArea>
                            ) : (
                                responseTimeData.length > 0 ? (
                                    <Center>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <LineChart data={responseTimeData}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="x" tickFormatter={(time) => {
                                                    const [h, m, s] = time.split(':');
                                                    const hour = parseInt(h);
                                                    const ampm = hour >= 12 ? 'PM' : 'AM';
                                                    const hour12 = hour % 12 || 12;
                                                    return `${hour12}:${m} ${ampm}`;
                                                }} tick={{ fontSize: 10 }} />
                                                {/* <YAxis /> */}
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: '#2C2C2C', color: '#fff', border: 'none' }}
                                                    formatter={(value, name, props) => {
                                                        const status = logs.find(l => {
                                                            const logTime = l.timestamp?.toDate()?.toLocaleTimeString();
                                                            return logTime === props?.payload?.x;
                                                        })?.isUp;
                                                        return [
                                                            `${value} ms`,
                                                            `Response Time`,

                                                        ];
                                                    }}
                                                    labelFormatter={(label) => `Time: ${label} | ${logs.find(l => l.timestamp?.toDate()?.toLocaleTimeString() === label)?.isUp ? 'UP' : 'DOWN'}`}
                                                />
                                                <Line type="monotone" dataKey="y" stroke="#007bff" dot={false} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </Center>
                                ) : (
                                    <Text align="center" color="dimmed" mt="md">No response time data available.</Text>
                                )
                            )}
                        </Paper>
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 6 }}>
                        <Paper shadow="xs" p="md" mb="lg" withBorder>
                            <Title order={4} mb="sm">Status Notes & Incidents</Title>
                            <Stack>
                                <TextInput
                                    placeholder="Describe incident..."
                                    value={incidentInput}
                                    onChange={(e) => setIncidentInput(e.currentTarget.value)}
                                />
                                <Button onClick={submitIncident} disabled={!incidentInput.trim()}>
                                    Add Incident
                                </Button>
                                <ScrollArea mih={130} mah={300}>
                                    {incidents.length === 0 ? (
                                        <Text size="sm" color="dimmed">No incidents logged yet.</Text>
                                    ) : (
                                        incidents.map((i) => (
                                            <Paper key={i.id} shadow="xs" p="sm" withBorder mb="sm">
                                                <Text size="sm" fw={500}>{new Date(i.createdAt?.seconds * 1000).toLocaleString()}</Text>
                                                <Text size="sm">{i.message}</Text>
                                            </Paper>
                                        ))
                                    )}
                                </ScrollArea>
                            </Stack>
                        </Paper>
                        <Paper shadow="xs" p="md" mb="lg" withBorder>
                            <Title order={4} mb="sm">Alert History</Title>
                            <ScrollArea mih={200} mah={300}>
                                <Table striped>
                                    <Table.Thead>
                                        <Table.Tr>
                                            <Table.Th>Status</Table.Th>
                                            <Table.Th>Method</Table.Th>
                                            <Table.Th>Sent At</Table.Th>
                                        </Table.Tr>
                                    </Table.Thead>
                                    <Table.Tbody>
                                        {alerts.map((alert) => (
                                            <Table.Tr key={alert.id}>
                                                <Table.Td>
                                                    <Badge color={alert.status === 'recovered' ? 'green' : 'red'}>
                                                        {alert.status.toUpperCase()}
                                                    </Badge>
                                                </Table.Td>
                                                <Table.Td>{alert.method}</Table.Td>
                                                <Table.Td>{alert.sentAt?.toDate().toLocaleString() ?? '—'}</Table.Td>
                                            </Table.Tr>
                                        ))}
                                    </Table.Tbody>
                                </Table>
                            </ScrollArea>
                        </Paper>
                    </Grid.Col>
                </Grid>
            )}
        </Flex>
    </>
}
