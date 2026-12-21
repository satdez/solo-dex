"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Camera } from "@/components/icons";
import { AnimatePresence, InfoSheet, toast } from "@/components/kit";
import { goBack } from "@/lib/nav";
import { Field, Page, Row, Rows } from "@/components/flow";
import { Avatar, Button } from "@/components/ui";
import { setDemo, useDemo, useSceneUi } from "@/lib/demo";

/** A picked photo, cropped square and small enough to keep. */
const toAvatar = (file: File) => new Promise<string>((done, fail) => {
  const img = new Image();
  img.onerror = fail;
  img.onload = () => {
    const c = document.createElement("canvas"), n = Math.min(img.width, img.height);
    c.width = c.height = 240;
    c.getContext("2d")!.drawImage(img, (img.width - n) / 2, (img.height - n) / 2, n, n, 0, 0, 240, 240);
    URL.revokeObjectURL(img.src);
    done(c.toDataURL("image/jpeg", 0.85));
  };
  img.src = URL.createObjectURL(file);
});

export default function EditProfile() {
  const ui = useSceneUi<{ sheet: "ig" }>();
  const router = useRouter();
  const d = useDemo();
  const [name, setName] = useState(d.name);
  const [place, setPlace] = useState(d.place);
  const [avatar, setAvatar] = useState(d.avatar);
  const [tried, setTried] = useState(false);
  const [ig, setIg] = useState(ui.sheet === "ig");
  const [handle, setHandle] = useState("");
  const changed = name !== d.name || place !== d.place || avatar !== d.avatar;
  const save = () => {
    if (!name.trim()) return setTried(true);
    setDemo({ name: name.trim(), place: place.trim() || d.place, avatar, profileDone: 100 });
    toast("Profile updated");
    goBack(router);
  };
  return (
    <>
      <Page title="Edit profile" foot={<Button block aria-disabled={!changed} onClick={() => changed && save()}>Save</Button>}>
        <div className="flex flex-col gap-6 px-5 pt-4">
          <label className="mx-auto flex cursor-pointer flex-col items-center gap-3">
            <Avatar src={avatar} size={104} ring />
            <span className="btn-soft v-soft btn-sm"><Camera size={15} /> Change photo</span>
            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) try { setAvatar(await toAvatar(f)); } catch { toast("That photo didn't open. Try another one"); } }} />
          </label>
          <Field label="Name" autoComplete="given-name" value={name} onChange={(e) => { setName(e.target.value); setTried(false); }} error={tried && !name.trim() && "Add your name"} />
          <Field label="City" autoComplete="address-level2" value={place} onChange={(e) => setPlace(e.target.value)} help="Brands use this for local challenges." />
          <Rows label="Instagram"><Row obj="verify-ig" title={`@${d.handle}`} body="Connected. Your posts are checked against it." value="Change" onClick={() => setIg(true)} /></Rows>
        </div>
      </Page>
      <AnimatePresence>
        {ig && (
          <InfoSheet key="ig" title="Change Instagram" onClose={() => setIg(false)}>
            <p className="text-[14px] leading-[1.45] text-muted">We&apos;ll check the new account is yours. Challenges you&apos;re already in stay on @{d.handle}.</p>
            <Field className="mt-5" aria-label="New Instagram handle" placeholder="new.handle" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={handle} before={<span className="text-muted">@</span>} onChange={(e) => setHandle(e.target.value.replace(/[^\w.]/g, ""))} />
            <Button block className="mt-6" aria-disabled={handle.length < 2} onClick={() => { if (handle.length < 2) return; setDemo({ handle }); setIg(false); toast(`@${handle} is connected`); }}>Check this account</Button>
          </InfoSheet>
        )}
      </AnimatePresence>
    </>
  );
}
