import Link from "next/link";
import { Icon } from "./icons";

export function PageTitle({
  title,
  description,
  back,
  action,
}: {
  title: string;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  action?: React.ReactNode;
}) {
  return (
    <div className="head">
      <div>
        {back ? (
          <Link href={back.href} className="back">
            <Icon name="back" />
            {back.label}
          </Link>
        ) : null}
        <h1>{title}</h1>
        {description ? <p className="muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export const inputClass = "input";
