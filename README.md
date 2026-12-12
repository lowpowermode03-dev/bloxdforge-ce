# PlanetBloxd Community Edition

An open-source Bloxd.io creator hub for builders, modders, and players.

PlanetBloxd brings together browser-based texture creation, world tools, scripting resources, a community Workshop, and practical guides. This Community Edition runs locally with static data and can optionally use the PlanetBloxd Supabase project for hosted Workshop records.

## Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

See [`supabase/README.md`](supabase/README.md) for the PlanetBloxd database schema and deployment environment setup. The application continues to run in local-only mode when Supabase is not configured.

See `public/README.md` for instructions on setting up the required assets.

PlanetBloxd Community Edition (khrotu) is licensed under the Apache License, Version 2.0.

Voxel Builder (nimadez) is licensed under the GNU General Public License, Version 3.0.

Monaco Editor (Microsoft) is licensed under the MIT License.
