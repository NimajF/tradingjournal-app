import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type FormLayoutProps = {
  backHref: string;
  backLabel: string;
  title: string;
  description: string;
  error: string | null;
  footer: React.ReactNode;
  children: React.ReactNode; // the fields
};

// Layout of the create pages, with a title, the fields and the buttons
export default function FormLayout({
  backHref,
  backLabel,
  title,
  description,
  error,
  footer,
  children,
}: FormLayoutProps) {
  return (
    <div>
      {/* The arrow sits above the title on phones and hangs in the gutter on sm+,
          so the title always lines up with the form */}
      <div className="relative flex flex-col items-start gap-3 sm:block">
        <Link
          href={backHref}
          aria-label={backLabel}
          className="btn btn-icon -ml-1.5 sm:ml-0 sm:absolute! sm:right-full sm:mr-3 sm:top-1/2 sm:-translate-y-1/2"
        >
          <ArrowLeft size={16} />
        </Link>
        <h1 className="text-[1.875rem] text-balance text-foreground">
          {title}
        </h1>
      </div>
      <p className="mt-0.5 text-sm text-pretty text-muted-fg">{description}</p>
      <div className="mt-4 flex flex-col gap-4 border-t border-border pt-4">
        {children}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[13px] text-danger">
          {error}
        </p>
      )}
      <div className="mt-5 flex items-center justify-end gap-2">{footer}</div>
    </div>
  );
}

type FormFieldProps = {
  label: string;
  htmlFor?: string; // leave out when the control already has its own name
  optional?: boolean;
  children: React.ReactNode;
};

export function FormField({
  label,
  htmlFor,
  optional,
  children,
}: FormFieldProps) {
  const Label = htmlFor ? "label" : "span";

  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={htmlFor}
        className="text-[13px] font-medium text-foreground"
      >
        {label}
        {optional && (
          <span className="font-normal text-subtle-fg"> optional</span>
        )}
      </Label>
      {children}
    </div>
  );
}
