import type { MouseEvent, ReactNode } from "react";
import { BOOKING_LABEL, BOOKING_URL, isBookingUrlReady } from "@/lib/booking";
import { trackEvent } from "@/lib/metaPixel";

type BookingLinkProps = {
  contentName: string;
  className?: string;
  children?: ReactNode;
};

/**
 * Opens the Google Calendar appointment page in a new tab.
 * Meta Pixel: Schedule on click (the click, not a completed booking). No PII.
 * While BOOKING_URL is still the Workspace placeholder, the click is recorded
 * and the visitor stays on the site.
 */
const BookingLink = ({ contentName, className, children }: BookingLinkProps) => {
  const ready = isBookingUrlReady();

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!ready) e.preventDefault();
    trackEvent("Schedule", { content_name: contentName });
  };

  return (
    <a
      href={BOOKING_URL}
      target={ready ? "_blank" : undefined}
      rel={ready ? "noopener noreferrer" : undefined}
      onClick={onClick}
      className={className}
      aria-disabled={!ready}
      title={ready ? undefined : "Booking page link pending"}
    >
      {children ?? BOOKING_LABEL}
    </a>
  );
};

export default BookingLink;
