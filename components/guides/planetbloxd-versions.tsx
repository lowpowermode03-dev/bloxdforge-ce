/**
 *  Copyright (c) 2026 khrotu. Apache License 2.0.
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *  http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 */

export default function PlanetBloxdVersionsGuide() {
  return (
    <div className="space-y-6 text-gray-300 leading-relaxed">
      <section>
        <p className="mb-4">
          PlanetBloxd is a new chapter for the Bloxd.io creator toolkit previously known as BloxdForge. The name and visual identity have changed, but the goal remains familiar: put useful creative tools in one approachable place and let players keep building.
        </p>
        <p className="mb-4">Here is what changed, what stayed, and where the platform is headed.</p>
      </section>
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">From single-purpose tools to a Studio</h2>
        <p className="mb-4">
          The project began as a small collection of utilities for Bloxd.io players. Over time, texture editing, script writing, world tools, a resource library, and guides became part of one browser-based workspace. PlanetBloxd brings those tools together under a broader identity designed for builders, creators, and players alike.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">A new visual direction</h2>
        <p className="mb-4">
          PlanetBloxd trades the previous orange workshop look for a deep-space palette, violet planet mark, and cyan orbit accents. The updated design carries across the landing page, Studio, installable app, and share cards so the product feels like one connected destination.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Your existing work stays with you</h2>
        <p className="mb-4">
          Projects, settings, palettes, and saved recommendations stored in your browser are copied forward the first time you visit the new version. You can continue using the texture creator, remix tools, workshop, scripting resources, and world utilities without starting over.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">What PlanetBloxd includes</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>Browser-based texture creation and pack management.</li>
          <li>World and scripting tools, plus Bloxd.io API documentation.</li>
          <li>A Workshop for community builds, textures, and scripts.</li>
          <li>Guides and resources for players at every experience level.</li>
          <li>Supabase-ready community data with a local fallback for the Community Edition.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">A platform shaped by its community</h2>
        <p className="mb-4">
          PlanetBloxd is continuing the original project as an independent community platform. Its next steps are focused on polish, accessibility, reliable data, and giving creators more ways to share what they make. Browse the Studio, explore the Workshop, and help shape what comes next.
        </p>
      </section>
    </div>
  );
}
