import { CopyEmail } from "@/components/public/CopyEmail";
import { Tbd } from "@/components/public/Tbd";
import { TextLink } from "@/components/public/TextLink";
import type { PublicSettings } from "@/lib/schemas/settings";

/** Email, LinkedIn and GitHub, shared by the home contact block and /contact (FR-009). */
export function ContactChannels({ settings }: { settings: PublicSettings }) {
  const { contact, social } = settings;
  return (
    <div className="flex flex-col gap-s5">
      <p className="text-body-long">{contact?.sentence ?? <Tbd>One sentence on how to reach you</Tbd>}</p>
      {contact?.publicEmail ? (
        <CopyEmail email={contact.publicEmail} />
      ) : (
        <p className="text-subheading">
          <Tbd>Public email address</Tbd>
        </p>
      )}
      <ul className="flex flex-wrap gap-x-s6 gap-y-s3 text-body">
        <li>
          {social?.linkedin ? (
            <TextLink href={social.linkedin} external>
              LinkedIn
            </TextLink>
          ) : (
            <Tbd>LinkedIn</Tbd>
          )}
        </li>
        <li>
          {social?.github ? (
            <TextLink href={social.github} external>
              GitHub
            </TextLink>
          ) : (
            <Tbd>GitHub</Tbd>
          )}
        </li>
      </ul>
    </div>
  );
}
