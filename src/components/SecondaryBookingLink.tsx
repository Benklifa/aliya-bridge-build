import BookingLink from "@/components/BookingLink";
import { BOOKING_LABEL, BOOKING_RELATIONSHIP_NOTE } from "@/lib/booking";

type SecondaryBookingLinkProps = {
  contentName: string;
  className?: string;
};

/** Small secondary calendar link. Forms remain the primary way to get in touch. */
const SecondaryBookingLink = ({ contentName, className = "" }: SecondaryBookingLinkProps) => (
  <p className={`text-xs text-muted-foreground ${className}`.trim()}>
    Prefer to pick a time?{" "}
    <BookingLink contentName={contentName} className="underline underline-offset-2 hover:text-accent">
      {BOOKING_LABEL}
    </BookingLink>
    . {BOOKING_RELATIONSHIP_NOTE}
  </p>
);

export default SecondaryBookingLink;
