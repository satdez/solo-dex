"use client";

import { useState } from "react";
import { ArrowRight } from "@/components/icons";
import { Field } from "./flow";
import { InfoSheet } from "./kit";
import { Button } from "./ui";

export function AddressSheet({ name, cta, onClose, onSave }: { name?: string; cta: string; onClose: () => void; onSave: (a: string) => void }) {
  const [v, setV] = useState({ line: "", pin: "", city: "Bengaluru" });
  const [tried, setTried] = useState(false);
  const bad = { line: v.line.length < 8, pin: v.pin.length !== 6 };
  return (
    <InfoSheet title="Delivery address" onClose={onClose}>
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setTried(true); if (!bad.line && !bad.pin) onSave(`${name ? `${name}, ` : ""}${v.line}, ${v.city} ${v.pin}`); }}>
        <Field label="House and street" placeholder="Flat 4B, 12th Main" autoComplete="street-address" value={v.line} onChange={(e) => setV({ ...v, line: e.target.value })} error={tried && bad.line && "Add your house number and street"} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="PIN code" placeholder="560038" inputMode="numeric" autoComplete="postal-code" value={v.pin} onChange={(e) => setV({ ...v, pin: e.target.value.replace(/\D/g, "").slice(0, 6) })} error={tried && bad.pin && "6 digits"} />
          <Field label="City" autoComplete="address-level2" value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} />
        </div>
        <Button block className="mt-2">{cta} <ArrowRight size={18} /></Button>
      </form>
    </InfoSheet>
  );
}
