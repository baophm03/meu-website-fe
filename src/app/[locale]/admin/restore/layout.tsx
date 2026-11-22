"use client";

import { ability } from "@/config/casl/ability";
import { NoPermissionMessage } from "@/components/shared/no-permission-message";
import useAuthStore from "@/store/useAuthStore";
import useProfileStore from "@/store/useProfileStore";

export default function RestoreLayout({ children }: { children: React.ReactNode }) {
	const hasHydrated = useAuthStore((s) => s._hasHydrated);
	const user = useProfileStore((s) => s.appUser);

	if (!hasHydrated || !user) return null;

	// Khớp với backend: requirePermission("posts:create")
	if (!ability.can("CREATE", "POSTS")) {
		return <NoPermissionMessage />;
	}

	return <>{children}</>;
}
