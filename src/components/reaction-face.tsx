import Image from "next/image";
import { reactionImage, type Person, type Reaction } from "@/lib/crowd";

// Portrait tiles retain the supplied artwork; the frame masks sheet-edge seams.
export default function ReactionFace({ person, reaction }: { person: Person; reaction: Reaction }) {
  return person.images ? <span className="portrait-frame"><Image src={reactionImage(person, reaction)} alt="" width={512} height={512} sizes="(max-width: 600px) 42vw, 220px" /></span> : <>{reaction.emoji}</>;
}
