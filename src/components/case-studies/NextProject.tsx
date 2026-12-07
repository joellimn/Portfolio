import Image from "next/image";
import Link from "next/link";

/** Thumbnail sits on the image-column edge, 200px under the frame above.
 * 295px plus the column's 5px gap leaves 300px under the button before the footer. */
export function NextProject({
  href,
  title,
  image,
}: {
  href: string;
  title: string;
  image: { src: string; alt: string };
}) {
  return (
    <Link
      href={href}
      className="mt-[200px] mb-[295px] flex items-end gap-[7px] transition-opacity hover:opacity-50"
    >
      <div className="relative aspect-[1676/1182] w-[245px] shrink-0 overflow-hidden">
        <Image src={image.src} alt={image.alt} fill quality={95} sizes="245px" className="object-cover" />
      </div>
      <div className="flex flex-col gap-[5px]">
        <p className="text-black/50">Next Project</p>
        <p>{title}</p>
      </div>
    </Link>
  );
}
