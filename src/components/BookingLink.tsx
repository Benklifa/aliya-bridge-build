import type { ReactNode } from "react";
import { BOOKING_LABEL } from "@/lib/booking";
import { trackEvent } from "@/lib/metaPixel";

type BookingLinkProps = {
  contentName: string;
  className?: string;
  children?: ReactNode;
};

/**
 * Sends the visitor to /book, which reads BOOKING_URL.
 * Meta Pixel: Schedule on click (the click, not a completed booking). No PII.
 */
const BookingLink = ({ contentName, className, children }: BookingLinkProps) => (
  <a
    href="/book"
    onClick={() => trackEvent("Schedule", { content_name: contentName })}
    className={className}
  >
    {children ?? BOOKING_LABEL}
  </a>
);

export default BookingLink;
