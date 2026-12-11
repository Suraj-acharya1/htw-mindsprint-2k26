"use client";

import React from "react";
import { DISCLOSURE } from "@/lib/disclosure";

export function HowBuilt() {
  return (
    <article className="space-y-5 text-sm text-[var(--text-primary)]">
      <header>
        <h2 className="text-base font-semibold">How this was built</h2>
        <p className="mt-1 text-[var(--text-muted)]">
          HTW is built on our earlier project, StudyRAG V3. This page says what is old, what is new, what AI helped with and which third-party parts we use.
        </p>
      </header>
      <section>
        <h3 className="font-semibold">{DISCLOSURE.before.title}</h3>
        <p className="mt-1 text-[var(--text-muted)]">{DISCLOSURE.before.body}</p>
      </section>
      <section>
        <h3 className="font-semibold">Built during the event</h3>
        <div className="mt-2 overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
          <table className="w-full text-left">
            <caption className="sr-only">New work done during the event</caption>
            <thead className="bg-[var(--bg-surface)] text-[var(--text-muted)]">
              <tr><th scope="col" className="px-3 py-2">What</th><th scope="col" className="px-3 py-2">Where</th></tr>
            </thead>
            <tbody>
              {DISCLOSURE.during.map((d) => (
                <tr key={d.item} className="border-t border-[var(--border-subtle)]">
                  <td className="px-3 py-2">{d.item}</td>
                  <td className="px-3 py-2 text-[var(--text-muted)]">{d.where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h3 className="font-semibold">AI-assisted</h3>
        <p className="mt-1 text-[var(--text-muted)]">{DISCLOSURE.aiAssisted}</p>
      </section>
      <section>
        <h3 className="font-semibold">Third-party models, APIs, libraries and services</h3>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[var(--text-muted)]">
          {DISCLOSURE.thirdParty.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </section>
      <section>
        <h3 className="font-semibold">Content and credits</h3>
        <p className="mt-1 text-[var(--text-muted)]">{DISCLOSURE.content}</p>
      </section>
      <section>
        <h3 className="font-semibold">Known limits</h3>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[var(--text-muted)]">
          {DISCLOSURE.limits.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </section>
    </article>
  );
}
