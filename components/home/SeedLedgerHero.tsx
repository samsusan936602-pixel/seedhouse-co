"use client";

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { gardenPaths, type GardenPath } from './homeContent';

type SeedLedgerHeroProps = {
  returnsWindowDays: number;
  freeShippingThreshold: number;
};

export function SeedLedgerHero({ returnsWindowDays, freeShippingThreshold }: SeedLedgerHeroProps) {
  const [activePathId, setActivePathId] = useState<GardenPath['id']>('kitchen');
  const activePath = useMemo(
    () => gardenPaths.find((path) => path.id === activePathId) ?? gardenPaths[0],
    [activePathId],
  );
  return (
    <section className="seed-ledger-hero">
      <div className="seed-ledger-hero__backdrop" aria-hidden="true" />
      <div className="seed-ledger-hero__index" aria-hidden="true">
        <span>Eric Mavora</span>
        <span>Index 010</span>
        <span>01 — 03</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="seed-ledger-hero__copy"
      >
        <p className="seed-ledger-kicker">For the garden you are about to make</p>
        <h1>Plant a season worth remembering.</h1>
        <p className="seed-ledger-intro">
          Start with a patch, a pot, or a bright windowsill. Every item in the collection includes its growing and material details.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="seed-ledger-hero__pathfinder"
        aria-label="Choose a garden starting point"
      >
        <div className="seed-ledger-pathfinder__heading">
          <span>Choose your first grow</span>
          <span aria-hidden="true">↘</span>
        </div>
        <div className="seed-ledger-paths">
          {gardenPaths.map((path) => {
            const selected = activePath.id === path.id;
            return (
              <button
                key={path.id}
                type="button"
                className="seed-ledger-path"
                aria-pressed={selected}
                aria-label={`Choose ${path.title}`}
                onClick={() => setActivePathId(path.id)}
              >
                <span className="seed-ledger-path__number">{path.number}</span>
                <span className="seed-ledger-path__title">{path.title}</span>
                <span className="seed-ledger-path__description">{path.description}</span>
                <ArrowUpRight size={19} aria-hidden="true" />
              </button>
            );
          })}
        </div>
        <Link href={activePath.href} className="seed-ledger-primary-link">
          Begin with your garden <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </motion.div>

      <ul className="seed-ledger-facts" aria-label="Shopping information">
        <li><strong>US shipping only</strong><span>Ships within the United States</span></li>
        <li><strong>{returnsWindowDays}-day eligible returns</strong><span>Return window from delivery</span></li>
        <li><strong>Free US shipping over ${freeShippingThreshold}</strong><span>Guest checkout is available</span></li>
      </ul>
    </section>
  );
}
