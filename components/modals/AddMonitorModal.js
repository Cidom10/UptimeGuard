import { Modal, TextInput, Select, Switch, Button, Stack } from '@mantine/core';
import { useState } from 'react';

export default function AddMonitorModal({ opened, onClose, onAdd }) {
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [interval, setInterval] = useState('5');
    const [emailNotif, setEmailNotif] = useState(true);
    const [publicStatus, setPublicStatus] = useState(false);

    const handleAdd = () => {
        onAdd({
            name,
            url,
            intervalMinutes: parseInt(interval),
            notifyEmail: emailNotif,
            publicStatus,
        });
        // Reset form
        setName('');
        setUrl('');
        setInterval('5');
        setEmailNotif(true);
        setPublicStatus(false);
        onClose();
    };

    return (
        <Modal opened={opened} onClose={onClose} title="Add New Monitor" centered>
            <Stack>
                <TextInput label="Monitor Name" value={name} onChange={(e) => setName(e.currentTarget.value)} required />
                <TextInput label="URL to Monitor" value={url} onChange={(e) => setUrl(e.currentTarget.value)} required />
                <Select
                    label="Check Interval"
                    data={[
                        { value: '1', label: 'Every 1 minute' },
                        { value: '5', label: 'Every 5 minutes' },
                        { value: '15', label: 'Every 15 minutes' },
                    ]}
                    value={interval}
                    onChange={setInterval}
                />
                <Switch label="Email Notifications" checked={emailNotif} onChange={(e) => setEmailNotif(e.currentTarget.checked)} />
                <Switch label="Public Status Page" checked={publicStatus} onChange={(e) => setPublicStatus(e.currentTarget.checked)} />
                <Button onClick={handleAdd}>Add Monitor</Button>
            </Stack>
        </Modal>
    );
}