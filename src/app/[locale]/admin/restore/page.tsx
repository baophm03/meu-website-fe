import type { Metadata } from "next";
import RestoreClient from "./_components/restore-client";

export const metadata: Metadata = {
	title: "Restore seed | MeU Admin",
	robots: { index: false, follow: false },
};

export default function Page() {
	return <RestoreClient />;
}
