"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { X, Upload, Loader2, Mail, PackagePlus } from "lucide-react";
import toast from "react-hot-toast";

type PublishType = "schematic" | "texture" | "script" | "shader";
const ACCEPTED_EXTENSIONS: Record<PublishType, string[]> = {
  schematic: [".bloxdschem", ".schematic", ".schem", ".zip"],
  texture: [".zip"],
  script: [".js", ".mjs", ".cjs", ".ts", ".txt"],
  shader: [".zip"],
};
const TYPE_LABELS: Record<PublishType, string> = {
  schematic: "Schematic",
  texture: "Texture pack (.zip)",
  script: "Script",
  shader: "Shader pack (.zip)",
};
const MAX_ARCHIVE_SIZE = 50 * 1024 * 1024;
const MAX_SCRIPT_SIZE = 256 * 1024;

interface PublishAssetModalProps {
  onClose: () => void;
  onPublished: () => void;
}

export default function PublishAssetModal({ onClose, onPublished }: PublishAssetModalProps) {
  const [type, setType] = useState<PublishType>("schematic");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [email, setEmail] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    if (!supabase) return;
    void (async () => {
      const result = await supabase.auth.getUser();
      if (active) setUserEmail(result.data.user?.email ?? null);
    })();
    return () => { active = false; };
  }, []);

  const allowedExtensions = ACCEPTED_EXTENSIONS[type];
  const accept = allowedExtensions.join(",");

  const handleTypeChange = (nextType: PublishType) => {
    setType(nextType);
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      setMessage("Workshop publishing needs Supabase configured. Please try again later.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: "https://planet-bloxd.vercel.app/studio/workshop?publish=1" },
    });
    setLoading(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage("Check your email for a secure sign-in link. After signing in, reopen Publish and choose your file.");
  };

  const handlePublish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Workshop publishing is not configured yet.");
      return;
    }
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) {
      toast.error("Sign in with your email before publishing.");
      setUserEmail(null);
      return;
    }
    if (!file) {
      toast.error("Choose a file to publish.");
      return;
    }
    const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
    if (!allowedExtensions.includes(extension)) {
      toast.error(`Choose a supported ${TYPE_LABELS[type]} file.`);
      return;
    }
    const maxSize = type === "script" ? MAX_SCRIPT_SIZE : MAX_ARCHIVE_SIZE;
    if (file.size === 0 || file.size > maxSize) {
      toast.error(type === "script" ? "Scripts must be under 256 KB." : "Files must be under 50 MB.");
      return;
    }
    if (title.trim().length < 2 || title.trim().length > 80) {
      toast.error("Title must be between 2 and 80 characters.");
      return;
    }

    setLoading(true);
    setMessage("");
    let uploadedPath: string | null = null;
    try {
      let fileUrl: string | null = null;
      let content: string | null = null;
      if (type === "script") {
        content = await file.text();
        if (!content.trim()) throw new Error("The selected script is empty.");
      } else {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        uploadedPath = `${authData.user.id}/${crypto.randomUUID()}/${safeName}`;
        const { error: uploadError } = await supabase.storage
          .from("workshop-assets")
          .upload(uploadedPath, file, { contentType: file.type || "application/octet-stream", upsert: false });
        if (uploadError) throw uploadError;
        fileUrl = supabase.storage.from("workshop-assets").getPublicUrl(uploadedPath).data.publicUrl;
      }
      const author = String(
        authData.user.user_metadata?.display_name ||
        authData.user.user_metadata?.username ||
        authData.user.email || "Community member"
      ).slice(0, 80);
      const parsedTags = [...new Set(tags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean))].slice(0, 8);
      const { error: insertError } = await supabase.from("workshop_assets").insert({
        type,
        title: title.trim(),
        author,
        description: description.trim().slice(0, 500) || null,
        file_url: fileUrl,
        content,
        tags: parsedTags,
        owner_id: authData.user.id,
      });
      if (insertError) throw insertError;
      toast.success("Published to the Workshop!");
      onPublished();
      onClose();
    } catch (error) {
      if (uploadedPath) {
        await supabase.storage.from("workshop-assets").remove([uploadedPath]).catch(() => undefined);
      }
      const errorMessage = error instanceof Error ? error.message : "Could not publish this file.";
      const migrationMissing = /workshop-assets|workshop_assets_type_check|violates check constraint|bucket not found|schema cache/i.test(errorMessage);
      setMessage(migrationMissing
        ? "Workshop publishing is not enabled on the database yet. An administrator needs to apply supabase/migrations/002_workshop_publishing.sql."
        : errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-end md:items-center justify-center p-0 md:p-4" role="dialog" aria-modal="true" aria-labelledby="publish-workshop-title">
      <button aria-label="Close publish dialog" className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-2xl md:rounded-2xl border border-surface-border bg-background p-5 md:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-primary mb-2"><PackagePlus size={19} /><span className="text-xs font-semibold uppercase tracking-wider">Community Workshop</span></div>
            <h2 id="publish-workshop-title" className="text-2xl font-bold text-white">Publish an asset</h2>
            <p className="text-sm text-text-muted mt-1">Share a schematic, texture pack, script, or shader ZIP.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-text-muted hover:text-white hover:bg-white/5" aria-label="Close"><X size={18} /></button>
        </div>

        {!userEmail ? (
          <form className="space-y-4" onSubmit={handleSignIn}>
            <p className="text-sm text-text-muted">Sign in with an email link to publish files to the public Workshop.</p>
            <label className="block text-xs font-semibold text-text-muted">Email address
              <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-lg border border-surface-border bg-surface-hover px-3 py-2.5 text-sm text-white outline-none focus:border-primary" placeholder="you@example.com" />
            </label>
            {message && <p className="text-sm text-primary" role="status">{message}</p>}
            <button disabled={loading} className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />} Email me a sign-in link
            </button>
          </form>
        ) : (
          <form className="space-y-4" onSubmit={handlePublish}>
            <p className="text-xs text-text-subtle">Publishing as <span className="text-white">{userEmail}</span></p>
            <label className="block text-xs font-semibold text-text-muted">Asset type
              <select value={type} onChange={(event) => handleTypeChange(event.target.value as PublishType)} className="mt-1.5 w-full rounded-lg border border-surface-border bg-surface-hover px-3 py-2.5 text-sm text-white outline-none focus:border-primary">
                {(Object.keys(TYPE_LABELS) as PublishType[]).map((itemType) => <option key={itemType} value={itemType}>{TYPE_LABELS[itemType]}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-text-muted">Title
              <input required minLength={2} maxLength={80} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1.5 w-full rounded-lg border border-surface-border bg-surface-hover px-3 py-2.5 text-sm text-white outline-none focus:border-primary" placeholder="Give your creation a name" />
            </label>
            <label className="block text-xs font-semibold text-text-muted">Description
              <textarea maxLength={500} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1.5 w-full resize-y rounded-lg border border-surface-border bg-surface-hover px-3 py-2.5 text-sm text-white outline-none focus:border-primary" placeholder="What should the community know?" />
            </label>
            <label className="block text-xs font-semibold text-text-muted">Tags <span className="font-normal">(comma-separated)</span>
              <input value={tags} onChange={(event) => setTags(event.target.value)} className="mt-1.5 w-full rounded-lg border border-surface-border bg-surface-hover px-3 py-2.5 text-sm text-white outline-none focus:border-primary" placeholder="starter, survival, pvp" />
            </label>
            <div>
              <label className="block text-xs font-semibold text-text-muted mb-1.5">File <span className="font-normal">({type === "script" ? "JS, MJS, CJS, TS, or TXT · up to 256 KB" : `${allowedExtensions.join(", ")} · up to 50 MB`})</span></label>
              <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full min-h-20 rounded-lg border border-dashed border-surface-border bg-surface-hover/50 p-4 text-left hover:border-primary/60">
                <span className="flex items-center gap-2 text-sm text-white"><Upload size={16} className="text-primary" />{file ? file.name : "Choose a file"}</span>
                {file && <span className="block text-xs text-text-subtle mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>}
              </button>
              <input ref={fileInputRef} type="file" accept={accept} className="sr-only" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
            </div>
            <p className="text-xs leading-relaxed text-text-subtle">Only share files you have permission to distribute. Published assets are public and can be downloaded by anyone.</p>
            {message && <p className="text-sm text-red-300" role="alert">{message}</p>}
            <button disabled={loading || !file} className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Publish to Workshop
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
