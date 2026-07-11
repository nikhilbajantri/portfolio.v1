"use client";

import type * as THREE from "three";
import type { RefObject } from "react";
import type { PartRegistry } from "@/components/three/partRegistry";
import Pcb from "@/components/three/parts/Pcb";
import { SolderPoint } from "@/components/three/parts/SolderPoints";
import BottomHousing from "@/components/three/parts/BottomHousing";
import { LeafContact } from "@/components/three/parts/LeafContacts";
import Spring from "@/components/three/parts/Spring";
import Stem from "@/components/three/parts/Stem";
import TopHousing from "@/components/three/parts/TopHousing";
import StabilizerWire from "@/components/three/parts/StabilizerWire";
import Keycap from "@/components/three/parts/Keycap";
import KeycapLegend from "@/components/three/parts/KeycapLegend";

type Props = {
  registry: RefObject<PartRegistry>;
  legendMaterial?: THREE.Material;
  onKeycapClick?: () => void;
  onKeycapHover?: (over: boolean) => void;
};

/** assembles the full switch from parts/ — transforms come from the applier */
export default function KeyModel({
  registry,
  legendMaterial,
  onKeycapClick,
  onKeycapHover,
}: Props) {
  return (
    <>
      <Pcb registry={registry} />
      <SolderPoint registry={registry} id="solderL" />
      <SolderPoint registry={registry} id="solderR" />
      <BottomHousing registry={registry} />
      <LeafContact registry={registry} id="leafL" />
      <LeafContact registry={registry} id="leafR" />
      <Spring registry={registry} />
      <Stem registry={registry} />
      <TopHousing registry={registry} />
      <StabilizerWire registry={registry} />
      <group
        onClick={onKeycapClick}
        onPointerOver={() => onKeycapHover?.(true)}
        onPointerOut={() => onKeycapHover?.(false)}
      >
        <Keycap
          registry={registry}
          extraSolidMaterials={legendMaterial ? [legendMaterial] : undefined}
        >
          {legendMaterial && <KeycapLegend material={legendMaterial} />}
        </Keycap>
      </group>
    </>
  );
}
