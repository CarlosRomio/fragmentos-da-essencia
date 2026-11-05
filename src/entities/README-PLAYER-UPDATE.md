# Player update — torso, locomotion and cape

## Changes
- Rebuilt the tunic torso as a tapered, faceted ring mesh: broader shoulders, narrower waist and a slightly open hem.
- Moved the upper-body pivot to hip height while preserving the original world-space placement through a visual child group. Torso and head now rotate around a more believable pivot.
- Reworked gait phase to follow actual horizontal velocity rather than a fixed frequency based only on a normalized blend. This should reduce foot sliding when speed changes.
- Added more restrained torso sway and head counter-motion with separate smoothing.
- Moved the cape farther behind the torso and constrained its procedural deformation to move away from the body, reducing intersections.

## Installation
Replace the complete `player/` folder with the one in this archive.

## Validation
JavaScript syntax was checked for all modules. The update has not been executed in the browser/game runtime; verify foot contact, cape clearance from shoulders/arms, and torso pivot in motion.
