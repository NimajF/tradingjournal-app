import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNewsletterById } from "@/app/actions/newsletter";
import {
  isEmptyNoteContent,
  wrapImagesForPrint,
} from "@/lib/utils/noteContent";
import { formatPublishedOn, getReadingTime } from "@/lib/utils/newsletter";
import PrintControls from "@/app/(print)/_components/PrintControls";
import PrintStyles from "@/app/(print)/_components/PrintStyles";
import { cldImage, cldImagesInHtml } from "@/lib/cloudinaryUrl";

type Props = { params: Promise<{ newsletterId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { newsletterId } = await params;
  const { data: newsletter } = await getNewsletterById(newsletterId);
  // The browser uses the tab title as the PDF file name.
  return {
    title: { absolute: newsletter?.title || "Newsletter" },
  };
}

export default async function NewsletterExportPage({ params }: Props) {
  const { newsletterId } = await params;
  const { data: newsletter, error } = await getNewsletterById(newsletterId);
  if (!newsletter || error) notFound();

  const content = newsletter.content ?? "";
  const hasBody = !isEmptyNoteContent(content);

  return (
    // w-full because body is a flex column and mx-auto alone shrinks it.
    <main className="mx-auto w-full max-w-3xl px-6 py-10 print:p-0">
      <PrintControls backHref={`/newsletters/${newsletter.id}`} />
      <PrintStyles />

      <article>
        {newsletter.cover_image_url && (
          // Fixed height so a tall cover can't take the whole first page.
          <img
            src={cldImage(newsletter.cover_image_url)}
            alt=""
            className="mb-8 block h-[70mm] w-full rounded-md object-cover break-inside-avoid"
          />
        )}

        <h1 className="text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.022em]">
          {newsletter.title || "Untitled newsletter"}
        </h1>
        {newsletter.description && (
          <p className="mt-2 text-lg leading-normal text-muted-fg">
            {newsletter.description}
          </p>
        )}
        <p className="mt-4 text-sm text-muted-fg">
          {formatPublishedOn(newsletter.created_at)}
          {hasBody && ` · ${getReadingTime(content)} min read`}
        </p>

        <div className="mt-6 border-t border-foreground pt-8">
          {hasBody ? (
            // Images as blocks so break-inside works, and capped so each one
            // fits on a single page.
            <div
              className="newsletter-read tiptap [&_img]:block [&_img]:h-auto [&_img]:max-h-[240mm] [&_img]:object-contain [&_img]:max-w-full [&_img]:break-inside-avoid"
              dangerouslySetInnerHTML={{
                __html: wrapImagesForPrint(cldImagesInHtml(content)),
              }}
            />
          ) : (
            <p className="text-sm text-muted-fg">Nothing written yet.</p>
          )}
        </div>
      </article>
    </main>
  );
}
