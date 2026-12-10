"use client";

import { useDeferredValue, useEffect, useMemo, useState, type FormEvent } from "react";
import { ImagePlus, LoaderCircle, Pencil, Plus, RefreshCw, Search, SlidersHorizontal, UserRoundPlus } from "lucide-react";
import { actions, useAllUsers, useUser } from "@/hooks/use-api";
import { Avatar, Badge, Card, DataState, Modal, PageHeader, Pagination, Table, Td, Th } from "@/components/admin/ui";
import { Button } from "@/components/admin/button";
import { fmtDate, safe, statusTone } from "@/lib/format";
import type { User } from "@/types/planoka";

const fieldClass = "h-10 rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
type UserRole = "USER" | "MODERATOR" | "ADMIN";
type UserForm = {
  nom: string;
  email: string;
  clerkId: string;
  role: UserRole;
  ville: string;
  langue: "FR" | "EN";
  theme: "SYSTEM" | "LIGHT" | "DARK";
  password: string;
  passwordConfirmation: string;
};
const emptyUserForm = (): UserForm => ({
  nom: "",
  email: "",
  clerkId: "",
  role: "USER",
  ville: "",
  langue: "FR",
  theme: "SYSTEM",
  password: "",
  passwordConfirmation: "",
});
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*(?:\d|\W+))(?![.\n]).{8,}$/;

export default function UsersPage() {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<UserForm>(emptyUserForm);
  const [createAvatar, setCreateAvatar] = useState<File | null>(null);
  const [createAvatarPreview, setCreateAvatarPreview] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editChanges, setEditChanges] = useState<UserForm | null>(null);
  const [editAvatar, setEditAvatar] = useState<File | null>(null);
  const [editAvatarPreview, setEditAvatarPreview] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const dq = useDeferredValue(q);
  const { data, error, isLoading, isValidating, mutate } = useAllUsers({
    page,
    limit: 10,
    role: role || undefined,
    search: dq.trim() || undefined,
  });
  const { data: userDetails, error: detailError, isLoading: isDetailLoading } = useUser(selectedUser?.id ?? null);
  const detailUser = userDetails ?? selectedUser;
  const editForm = editChanges ?? {
    ...emptyUserForm(),
    nom: detailUser?.nom ?? "",
    email: detailUser?.email ?? "",
    role: (detailUser?.role ?? "USER") as UserRole,
    ville: detailUser?.ville ?? "",
    langue: (detailUser?.langue ?? "FR") as UserForm["langue"],
    theme: (detailUser?.theme ?? "SYSTEM") as UserForm["theme"],
  };

  useEffect(() => {
    fetch("/api/proxy/me", { credentials: "same-origin" })
      .then((response) => response.ok ? response.json() : null)
      .then((body: { data?: { email?: string }; email?: string } | null) => setAdminEmail(body?.data?.email ?? body?.email ?? ""))
      .catch(() => undefined);
  }, []);

  const rows = useMemo(() => data?.data ?? [], [data?.data]);

  const chooseAvatar = (file: File | undefined, setFile: (value: File | null) => void, setPreview: (value: string) => void) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFile(null);
      setPreview("");
      return;
    }
    setFile(file);
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") setPreview(reader.result);
    }, { once: true });
    reader.readAsDataURL(file);
  };

  const createUser = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void safe(async () => {
      setIsSaving(true);
      let uploaded: { url: string; publicId: string } | undefined;
      try {
        if (createAvatar) uploaded = await actions.uploadMedia(createAvatar);
        await actions.createUser({
          nom: createForm.nom.trim(),
          email: createForm.email.trim(),
          clerkId: createForm.clerkId.trim() || undefined,
          role: createForm.role,
          password: createForm.password || undefined,
          ville: createForm.ville.trim() || undefined,
          langue: createForm.langue,
          theme: createForm.theme,
          avatarUrl: uploaded?.url,
        });
        setCreateOpen(false);
        setCreateForm(emptyUserForm());
        setCreateAvatar(null);
        setCreateAvatarPreview("");
      } catch (error) {
        if (uploaded) {
          try {
            const cleanup = await actions.deleteMedia([uploaded.publicId]);
            if (cleanup.deleted.some((item) => item.error)) {
              throw new Error("Le compte n’a pas été créé et l’image temporaire n’a pas pu être supprimée.");
            }
          } catch (cleanupError) {
            throw new AggregateError([error, cleanupError], "Création échouée et nettoyage de l’image impossible.");
          }
        }
        throw error;
      } finally {
        setIsSaving(false);
      }
    });
  };

  const openUser = (user: User) => {
    setSelectedUser(user);
    setEditChanges(null);
    setEditAvatar(null);
    setEditAvatarPreview("");
  };

  const updateUser = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedUser || detailError || isDetailLoading) return;
    void safe(async () => {
      setIsSaving(true);
      let uploaded: { url: string; publicId: string } | undefined;
      try {
        if (editAvatar) uploaded = await actions.uploadMedia(editAvatar);
        await actions.updateUser(selectedUser.id, {
          nom: editForm.nom.trim(),
          email: editForm.email.trim(),
          role: editForm.role,
          ville: editForm.ville.trim(),
          langue: editForm.langue,
          theme: editForm.theme,
          password: editForm.password || undefined,
          avatarUrl: uploaded?.url,
        });
        setSelectedUser(null);
      } catch (error) {
        if (uploaded) {
          try {
            const cleanup = await actions.deleteMedia([uploaded.publicId]);
            if (cleanup.deleted.some((item) => item.error)) {
              throw new Error("Le profil n’a pas été modifié et l’image temporaire n’a pas pu être supprimée.");
            }
          } catch (cleanupError) {
            throw new AggregateError([error, cleanupError], "Modification échouée et nettoyage de l’image impossible.");
          }
        }
        throw error;
      } finally {
        setIsSaving(false);
      }
    }, undefined, "Profil utilisateur mis à jour.");
  };

  const userActions = (user: User) => {
    const isSelf = Boolean(adminEmail && user.email.toLocaleLowerCase() === adminEmail.toLocaleLowerCase());
    return (
      <div className="flex flex-wrap justify-end gap-1.5">
        <Button size="sm" variant="outline" onClick={() => openUser(user)}><Pencil />Modifier</Button>
        <Button size="sm" variant="outline" disabled={isSelf && user.role === "ADMIN"} title={isSelf && user.role === "ADMIN" ? "Vous ne pouvez pas modifier votre propre rôle." : undefined}
          onClick={() => safe(() => actions.assignRole(user.id, user.role === "ADMIN" ? "USER" : "ADMIN"), `Changer le rôle de ${user.nom} ?`)}>
          {user.role === "ADMIN" ? "Rétrograder" : "Promouvoir admin"}
        </Button>
        <Button size="sm" variant="destructive" disabled={isSelf} title={isSelf ? "Vous ne pouvez pas supprimer votre propre compte." : undefined}
          onClick={() => safe(() => actions.deleteUser(user.id), `Supprimer ${user.nom} ?`)}>
          Supprimer
        </Button>
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Utilisateurs"
        subtitle={`${(data?.total ?? 0).toLocaleString("fr-FR")} comptes • Gérez les membres de la communauté`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => void mutate()} disabled={isValidating} aria-label="Actualiser les utilisateurs">
              <RefreshCw className={isValidating ? "animate-spin" : ""} />Actualiser
            </Button>
            <Button onClick={() => setCreateOpen(true)}><Plus />Nouvel utilisateur</Button>
          </div>
        }
      />

      <Card className="space-y-4">
        <div className="flex flex-col gap-2 lg:flex-row">
          <label className="relative min-w-0 flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/45" />
            <input value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} placeholder="Nom ou e-mail…" aria-label="Rechercher un utilisateur"
              className="h-10 w-full rounded-md border border-line bg-surface-subtle pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
          </label>
          <div className="flex gap-2 overflow-x-auto">
            <select value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }} aria-label="Filtrer par rôle" className={fieldClass}>
              <option value="">Rôle : Tous</option><option value="USER">Utilisateur</option><option value="MODERATOR">Modérateur</option><option value="ADMIN">Administrateur</option>
            </select>
            <Button variant="outline" size="icon" aria-label="Effacer les filtres" title="Effacer les filtres"
              disabled={!q && !role}
              onClick={() => { setQ(""); setRole(""); setPage(1); }}>
              <SlidersHorizontal />
            </Button>
          </div>
        </div>

        <DataState isLoading={isLoading} error={error} isEmpty={false}>
          {!rows.length ? (
            <p className="py-10 text-center text-sm text-ink/55">{data?.total ? "Aucun utilisateur ne correspond aux filtres." : "Aucun utilisateur à afficher."}</p>
          ) : (
            <>
              <div className="hidden md:block">
                <Table>
                  <thead><tr><Th>Utilisateur</Th><Th>Rôle</Th><Th>Ville</Th><Th>Inscription</Th><Th>Actions</Th></tr></thead>
                  <tbody>
                    {rows.map((user) => (
                      <tr key={user.id}>
                        <Td><button type="button" onClick={() => openUser(user)} className="flex max-w-full items-center gap-3 text-left" aria-label={`Ouvrir le profil de ${user.nom}`}><Avatar nom={user.nom} url={user.avatarUrl} /><span className="min-w-0"><span className="block truncate font-medium text-ink">{user.nom}</span><span className="mt-0.5 block truncate text-xs text-ink/55">{user.email}</span></span></button></Td>
                        <Td><Badge tone={statusTone(user.role)}>{user.role}</Badge></Td>
                        <Td>{user.ville ?? "—"}</Td>
                        <Td>{fmtDate(user.createdAt)}</Td>
                        <Td>{userActions(user)}</Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              <div className="space-y-3 md:hidden">
                {rows.map((user) => (
                  <article key={user.id} className="rounded-lg border border-line bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar nom={user.nom} url={user.avatarUrl} />
                        <button type="button" onClick={() => openUser(user)} className="min-w-0 text-left" aria-label={`Ouvrir le profil de ${user.nom}`}><span className="block truncate text-sm font-medium">{user.nom}</span><span className="block truncate text-xs text-ink/55">{user.email}</span></button>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                      <div className="flex items-center gap-2"><Badge tone={statusTone(user.role)}>{user.role}</Badge><span className="text-xs text-ink/55">{user.ville ?? "—"}</span></div>
                    </div>
                    <p className="mt-2 text-xs text-ink/50">Inscrit le {fmtDate(user.createdAt)}</p>
                    <div className="mt-3">{userActions(user)}</div>
                  </article>
                ))}
              </div>
              <Pagination page={page} total={data?.total ?? 0} limit={data?.limit ?? 10} onChange={setPage} />
            </>
          )}
        </DataState>
      </Card>

      {createOpen && (
        <Modal title="Nouvel utilisateur" onClose={() => setCreateOpen(false)} size="xl">
          <form onSubmit={createUser} className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar nom={createForm.nom} url={createAvatarPreview || undefined} />
              <label className="flex cursor-pointer items-center gap-2 rounded-md border border-line px-3 py-2 text-sm hover:bg-surface-subtle">
                <ImagePlus size={16} />Photo de profil
                <input type="file" accept="image/*" className="sr-only"
                  onChange={(event) => chooseAvatar(event.target.files?.[0], setCreateAvatar, setCreateAvatarPreview)} />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Nom complet" value={createForm.nom} required autoComplete="name"
                onChange={(value) => setCreateForm({ ...createForm, nom: value })} />
              <TextField label="Adresse e-mail" type="email" value={createForm.email} required autoComplete="email"
                onChange={(value) => setCreateForm({ ...createForm, email: value })} />
              <TextField label="Identifiant Clerk (facultatif)" value={createForm.clerkId}
                onChange={(value) => setCreateForm({ ...createForm, clerkId: value })} />
              <TextField label="Mot de passe (facultatif)" type="password" value={createForm.password}
                minLength={8} pattern={passwordPattern.source}
                title="8 caractères minimum, avec majuscule, minuscule et chiffre ou symbole."
                onChange={(value) => setCreateForm({ ...createForm, password: value })} />
              <TextField label="Confirmer le mot de passe" type="password" value={createForm.passwordConfirmation}
                minLength={8} required={Boolean(createForm.password)}
                onChange={(value) => setCreateForm({ ...createForm, passwordConfirmation: value })} />
              <TextField label="Ville" value={createForm.ville} onChange={(value) => setCreateForm({ ...createForm, ville: value })} />
              <SelectField label="Rôle" value={createForm.role}
                onChange={(value) => setCreateForm({ ...createForm, role: value as UserRole })}
                options={[["USER", "Utilisateur"], ["MODERATOR", "Modérateur"], ["ADMIN", "Administrateur"]]} />
              <SelectField label="Langue" value={createForm.langue}
                onChange={(value) => setCreateForm({ ...createForm, langue: value as UserForm["langue"] })}
                options={[["FR", "Français"], ["EN", "English"]]} />
              <SelectField label="Thème" value={createForm.theme}
                onChange={(value) => setCreateForm({ ...createForm, theme: value as UserForm["theme"] })}
                options={[["SYSTEM", "Système"], ["LIGHT", "Clair"], ["DARK", "Sombre"]]} />
            </div>
            {createForm.password && (
              <p className={createForm.password !== createForm.passwordConfirmation ? "text-xs text-danger" : "text-xs text-ink/55"} role={createForm.password !== createForm.passwordConfirmation ? "alert" : undefined}>
                {createForm.password !== createForm.passwordConfirmation
                  ? "Les mots de passe ne correspondent pas."
                  : "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre ou symbole."}
              </p>
            )}
            <p className="text-xs text-ink/55">Sans mot de passe, le compte ne pourra pas utiliser la connexion locale par e-mail et mot de passe.</p>
            <Button type="submit" className="w-full" disabled={isSaving || Boolean(createForm.password && createForm.password !== createForm.passwordConfirmation)}>
              {isSaving ? <LoaderCircle className="animate-spin" /> : <UserRoundPlus />}
              Créer l’utilisateur
            </Button>
          </form>
        </Modal>
      )}
      {selectedUser && (
        <Modal title="Profil utilisateur" onClose={() => setSelectedUser(null)} size="xl">
          <form onSubmit={updateUser} className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg bg-surface-subtle p-3">
              <Avatar nom={editForm.nom} url={editAvatarPreview || userDetails?.avatarUrl || selectedUser.avatarUrl} />
              <div className="min-w-0">
                <p className="truncate font-semibold">{userDetails?.nom ?? selectedUser.nom}</p>
                <p className="truncate text-xs text-ink/55">{userDetails?.email ?? selectedUser.email}</p>
              </div>
              <label className="ml-auto flex cursor-pointer items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-xs hover:bg-surface-subtle">
                <ImagePlus size={15} />Changer la photo
                <input type="file" accept="image/*" className="sr-only"
                  onChange={(event) => chooseAvatar(event.target.files?.[0], setEditAvatar, setEditAvatarPreview)} />
              </label>
            </div>
            {isDetailLoading && <p className="text-xs text-ink/55" role="status">Chargement du profil complet…</p>}
            {detailError && (
              <p className="rounded-md bg-danger-container p-3 text-sm text-danger" role="alert">
                Impossible de charger ce profil : {detailError.message}
              </p>
            )}
            {userDetails?._count && (
              <div className="grid grid-cols-3 gap-2 rounded-lg border border-line p-3 text-center text-xs sm:grid-cols-4">
                <Count label="Plans" value={userDetails._count.plans} />
                <Count label="Favoris" value={userDetails._count.favorites} />
                <Count label="Boosts" value={userDetails._count.boosts} />
                <Count label="Commentaires" value={userDetails._count.comments} />
                <Count label="Signalements" value={userDetails._count.reports} />
                <Count label="Abonnés" value={userDetails._count.followers} />
                <Count label="Abonnements" value={userDetails._count.following} />
              </div>
            )}
            {userDetails?.clerkId && <p className="text-xs text-ink/50">Clerk ID : <code>{userDetails.clerkId}</code></p>}
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Nom complet" value={editForm.nom} required maxLength={80}
                disabled={isDetailLoading || Boolean(detailError) || isSaving}
                onChange={(value) => setEditChanges({ ...editForm, nom: value })} />
              <TextField label="Adresse e-mail" type="email" value={editForm.email} required maxLength={255}
                disabled={isDetailLoading || Boolean(detailError) || isSaving}
                onChange={(value) => setEditChanges({ ...editForm, email: value })} />
              <TextField label="Ville" value={editForm.ville} maxLength={80}
                disabled={isDetailLoading || Boolean(detailError) || isSaving}
                onChange={(value) => setEditChanges({ ...editForm, ville: value })} />
              <SelectField label="Rôle" value={editForm.role}
                disabled={isDetailLoading || Boolean(detailError) || isSaving}
                onChange={(value) => setEditChanges({ ...editForm, role: value as UserRole })}
                options={[["USER", "Utilisateur"], ["MODERATOR", "Modérateur"], ["ADMIN", "Administrateur"]]} />
              <SelectField label="Langue" value={editForm.langue}
                disabled={isDetailLoading || Boolean(detailError) || isSaving}
                onChange={(value) => setEditChanges({ ...editForm, langue: value as UserForm["langue"] })}
                options={[["FR", "Français"], ["EN", "English"]]} />
              <SelectField label="Thème" value={editForm.theme}
                disabled={isDetailLoading || Boolean(detailError) || isSaving}
                onChange={(value) => setEditChanges({ ...editForm, theme: value as UserForm["theme"] })}
                options={[["SYSTEM", "Système"], ["LIGHT", "Clair"], ["DARK", "Sombre"]]} />
              <TextField label="Nouveau mot de passe (facultatif)" type="password" value={editForm.password}
                minLength={8} pattern={passwordPattern.source}
                title="8 caractères minimum, avec majuscule, minuscule et chiffre ou symbole."
                disabled={isDetailLoading || Boolean(detailError) || isSaving}
                onChange={(value) => setEditChanges({ ...editForm, password: value })} />
              <TextField label="Confirmer le mot de passe" type="password" value={editForm.passwordConfirmation}
                minLength={8} required={Boolean(editForm.password)}
                disabled={isDetailLoading || Boolean(detailError) || isSaving}
                onChange={(value) => setEditChanges({ ...editForm, passwordConfirmation: value })} />
            </div>
            {editForm.password && editForm.password !== editForm.passwordConfirmation && (
              <p className="text-xs text-danger" role="alert">Les mots de passe ne correspondent pas.</p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSelectedUser(null)} disabled={isSaving}>Annuler</Button>
              <Button type="submit" disabled={isDetailLoading || Boolean(detailError) || isSaving || Boolean(editForm.password && editForm.password !== editForm.passwordConfirmation)}>
                {isSaving ? <LoaderCircle className="animate-spin" /> : <Pencil />}
                Enregistrer
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function TextField({ label, value, onChange, type = "text", required, disabled, autoComplete, minLength, maxLength, pattern, title }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  title?: string;
}) {
  return (
    <label className="block text-xs font-medium text-ink/65">
      {label}
      <input type={type} value={value} required={required} disabled={disabled} autoComplete={autoComplete}
        minLength={minLength} maxLength={maxLength} pattern={pattern} title={title}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-10 w-full rounded-md border border-line bg-surface-subtle px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-60" />
    </label>
  );
}

function SelectField({ label, value, options, onChange, disabled }: {
  label: string;
  value: string;
  options: Array<[string, string]>;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <label className="block text-xs font-medium text-ink/65">
      {label}
      <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-10 w-full rounded-md border border-line bg-surface-subtle px-3 text-sm text-ink disabled:opacity-60">
        {options.map(([option, name]) => <option key={option} value={option}>{name}</option>)}
      </select>
    </label>
  );
}

function Count({ label, value }: { label: string; value?: number }) {
  return <div><p className="font-semibold tabular-nums text-ink">{value ?? "—"}</p><p className="mt-1 text-ink/55">{label}</p></div>;
}
