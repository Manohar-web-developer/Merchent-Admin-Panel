import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Cookies from "js-cookie";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, KeyRound, Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { login } from "@/redux/loginSlice";
import useCurrentUser from "@/lib/useCurrentUser";
import PageHeader from "@/components/common/PageHeader";
import { NotLoggedIn } from "./Profile";

const field =
  "w-full h-10 px-3 pr-10 rounded-lg border border-gray-200 bg-white text-sm text-gray-800 focus:outline-none focus:border-[#5A34FD]";

function PasswordInput({ label, value, onChange, hint }) {
  const [show, setShow] = useState(false);
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-gray-700">{label}</span>
      <div className="relative">
        <input type={show ? "text" : "password"} className={field} value={value} onChange={(e) => onChange(e.target.value)} autoComplete="new-password" />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer">
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {hint && <span className="text-[11px] text-gray-400">{hint}</span>}
    </label>
  );
}

export default function AccountSettings() {
  const { user, loading } = useCurrentUser();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  const changePassword = (e) => {
    e.preventDefault();
    if (!pw.currentPassword) return toast.error("Enter your current password");
    if (pw.newPassword.length < 6) return toast.error("New password must be at least 6 characters");
    if (pw.newPassword !== pw.confirm) return toast.error("New passwords don't match");
    if (pw.newPassword === pw.currentPassword) return toast.error("New password must be different");

    setSaving(true);
    api
      .post("user/change-password", { currentPassword: pw.currentPassword, newPassword: pw.newPassword })
      .then((res) => {
        toast.success(res.data.message);
        setPw({ currentPassword: "", newPassword: "", confirm: "" });
      })
      .catch((err) => toast.error(err?.response?.data?.errors?.[0] || err?.response?.data?.message || "Failed to change password"))
      .finally(() => setSaving(false));
  };

  const logout = () => {
    Cookies.remove("user_token");
    dispatch(login(""));
    navigate("/login");
  };

  return (
    <div className="w-full min-h-full bg-[#FAFBFD] p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-3xl mx-auto">
      <PageHeader title="Account Settings" subtitle="Password and sign-in for your admin account." />

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-[#5A34FD]" />
        </div>
      ) : !user ? (
        <NotLoggedIn />
      ) : (
        <>
          <Card className="bg-white rounded-xl border border-gray-200/80">
            <CardContent className="p-5 sm:p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-full bg-[#F0EEFF] text-[#5A34FD] flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-900">Change password</h2>
                  <p className="text-xs text-gray-500">Use at least 6 characters.</p>
                </div>
              </div>
              <form onSubmit={changePassword} className="space-y-4 max-w-md">
                <PasswordInput label="Current password" value={pw.currentPassword} onChange={(v) => setPw({ ...pw, currentPassword: v })} />
                <PasswordInput label="New password" value={pw.newPassword} onChange={(v) => setPw({ ...pw, newPassword: v })} hint="Minimum 6 characters" />
                <PasswordInput label="Confirm new password" value={pw.confirm} onChange={(v) => setPw({ ...pw, confirm: v })} />
                <Button type="submit" disabled={saving} className="h-10 px-5 bg-[#5A34FD] hover:bg-[#4C2BD8] text-white cursor-pointer">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Update password
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-white rounded-xl border border-gray-200/80">
            <CardContent className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-gray-900">Sign out</h2>
                <p className="text-xs text-gray-500">Signed in as {user.email}</p>
              </div>
              <Button variant="outline" onClick={logout} className="h-10 text-red-600 border-red-200 hover:bg-red-50 cursor-pointer">
                <LogOut className="w-4 h-4" /> Logout
              </Button>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
