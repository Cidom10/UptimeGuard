import { useEffect, useState } from 'react';
import { getMonitorBySlug, getMonitorLogs } from '../../../firebase';
import {
    Container,
    Title,
    Table,
    Loader,
    Text,
    Badge,
    RemoveScroll,
} from '@mantine/core';
import { useRouter } from 'next/router';
import Navbar from '../../../components/Navbar';

export default function MonitorLogsPage() {
    let router = useRouter();
    let slug = router.query.slug;
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!slug) return;
        getMonitorBySlug(slug).then((monitor) => {
            getMonitorLogs(monitor.id).then((logs) => {
                setLogs(logs);
                setLoading(false);
            }).catch((error) => {
                console.error("Error fetching logs:", error);
                setLoading(false);
            })
        })
    }, [slug]);

    return <RemoveScroll>
        <Navbar />
        <Container>
            <Title mt="xl" mb="md">Monitor Logs</Title>
            {loading ? (
                <Loader />
            ) : logs.length === 0 ? (
                <Text>No logs found for this monitor.</Text>
            ) : (
                <Table striped highlightOnHover>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th>Status</Table.Th>
                            <Table.Th>Response Time (ms)</Table.Th>
                            <Table.Th>Checked At</Table.Th>
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {logs.map((log) => (
                            <Table.Tr key={log.id}>
                                <Table.Td>
                                    <Badge color={log.isUp ? 'green' : 'red'}>{log.isUp ? 'UP' : 'DOWN'}</Badge>
                                </Table.Td>
                                <Table.Td>{log.responseTime ?? 'N/A'}</Table.Td>
                                <Table.Td>{log.timestamp?.toDate().toLocaleString() ?? '—'}</Table.Td>
                            </Table.Tr>
                        ))}
                    </Table.Tbody>
                </Table>
            )}
        </Container>
    </RemoveScroll>;
}
