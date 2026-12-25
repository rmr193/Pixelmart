"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard-shell";
import { api } from "@/lib/api";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function load(nextPage = page) {
    const data = await api<{ items: UserRow[]; totalPages: number }>(`/api/admin/users?page=${nextPage}`);
    setUsers(data.items);
    setTotalPages(data.totalPages);
  }

  useEffect(() => {
    load(page);
  }, [page]);

  return (
    <DashboardShell role="admin" title="User Management">
      <div className="overflow-x-auto rounded-[24px] border border-line bg-paper-strong">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line">
              {["Name", "Email", "Role", "Status", "Registered", "Actions"].map((heading) => (
                <th key={heading} className="px-4 py-3">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-line/70">
                <td className="px-4 py-3">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    onChange={async (e) => {
                      try {
                        await api(`/api/admin/users/${user.id}/role`, {
                          method: "PATCH",
                          body: JSON.stringify({ role: e.target.value }),
                        });
                        toast.success("Role updated.");
                        load();
                      } catch (error) {
                        toast.error(error instanceof Error ? error.message : "Could not change role.");
                      }
                    }}
                  >
                    <option>buyer</option>
                    <option>seller</option>
                    <option>admin</option>
                  </select>
                </td>
                <td className="px-4 py-3">{user.status}</td>
                <td className="px-4 py-3">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</td>
                <td className="px-4 py-3">
                  <button
                    className="text-copper"
                    onClick={async () => {
                      try {
                        await api(`/api/admin/users/${user.id}/status`, {
                          method: "PATCH",
                          body: JSON.stringify({ status: user.status === "blocked" ? "active" : "blocked" }),
                        });
                        load();
                      } catch (error) {
                        toast.error(error instanceof Error ? error.message : "Could not update status.");
                      }
                    }}
                  >
                    {user.status === "blocked" ? "Unblock" : "Block"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-3">
        <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
        <span>Page {page} of {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Next</button>
      </div>
    </DashboardShell>
  );
}
