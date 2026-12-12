import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, Loader2, LogIn, Mail, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import useCurrentUser from "@/lib/useCurrentUser";
import PageHeader from "@/components/common/PageHeader";

const field =
  "w-full h-10 pl-9 pr-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-800 focus:outline-none focus:border-[#5A34FD]";

const errMsg = (err, fallback) => err?.response?.data?.errors?.[0] || err?.response?.data?.message || fallback;

export default function Profile() {
  const { user, avatar, loading } = useCurrentUser();
  const [form, setForm] = useState({ name: "", email: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (user) setForm({ name: user.name || "", email: user.email || "" });
  }, [user]);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) return toast.error("Image must be under 2 MB");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const save = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Name must be at least 2 characters");
    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("email", form.email.trim());
    if (file) fd.append("profileImage", file);

    setSaving(true);
    api
      .put("user/update", fd)
      .then((res) => {
        toast.success(res.data.message);
        setFile(null);
        window.dispatchEvent(new Event("profile-updated"));
      })
      .catch((err) => toast.error(errMsg(err, "Failed to update profile")))
      .finally(() => setSaving(false));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-32">
        <Loader2 className="w-6 h-6 animate-spin text-[#5A34FD]" />
      </div>
    );
  }

  return (
    <div className="w-full min-h-full bg-[#FAFBFD] p-3 sm:p-6 md:p-8 space-y-4 sm:space-y-6 max-w-3xl mx-auto">
      <PageHeader title="My Profile" subtitle="Your name, email and photo shown across the admin panel." />

      {!user ? (
        <NotLoggedIn />
      ) : (
        <Card className="bg-white rounded-xl border border-gray-200/80">
          <CardContent className="p-5 sm:p-7">
            <form onSubmit={save} className="space-y-6">
              <div className="flex items-center gap-5">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-[#F0EEFF] text-[#5A34FD] text-2xl font-bold flex items-center justify-center overflow-hidden">
                    {preview || avatar ? (
                      <img src={preview || avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      initials(user.name)
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#5A34FD] text-white flex items-center justify-center border-2 border-white cursor-pointer"
                    title="Change photo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={pickFile} />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
                    {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)} · Member since {formatDate(user.createdAt)}
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-gray-700">Full name</span>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                </label>
                <label className="space-y-1.5">
                  <span className="text-xs font-semibold text-gray-700">Email</span>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                </label>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={saving} className="h-10 px-5 bg-[#5A34FD] hover:bg-[#4C2BD8] text-white cursor-pointer">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function NotLoggedIn() {
  return (
    <Card className="bg-white rounded-xl border border-gray-200/80">
      <CardContent className="py-14 text-center">
        <div className="w-12 h-12 rounded-full bg-[#F0EEFF] text-[#5A34FD] flex items-center justify-center mx-auto mb-3">
          <LogIn className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-gray-900">You're not logged in</p>
        <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
          Login is optional right now, so no account is loaded. Log in once to manage your profile and password.
        </p>
        <Link to="/login" className="inline-block mt-4 text-xs font-semibold text-white bg-[#5A34FD] px-4 py-2 rounded-lg">
          Go to login
        </Link>
      </CardContent>
    </Card>
  );
}
