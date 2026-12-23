import type { ReactNode } from "react";
import { BOOKING_LABEL, BOOKING_URL } from "@/lib/booking";
import { trackEvent } from "@/lib/metaPixel";

type BookingLinkProps = {
  contentName: string;
  className?: string;
  children?: ReactNode;
};

/**
 * Opens the Google Calendar appointment page in a new tab.
 * Meta Pixel: Schedule on click (the click, not a completed booking). No PII.
 */
const BookingLink = ({ contentName, className, children }: BookingLinkProps) => (
  <a
    href={BOOKING_URL}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => trackEvent("Schedule", { content_name: contentName })}
    className={className}
  >
    {children ?? BOOKING_LABEL}
  </a>
);

export default BookingLink;
