import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "../../firebase.js";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { Container, Title, Text, Loader, Group, Button, Paper, Stack } from "@mantine/core";

export default function AccountPage() {
	const router = useRouter();
	const [user, setUser] = useState(null);
	const [profile, setProfile] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {},[])
}
