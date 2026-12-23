import { auth } from '@/infra/auth/auth';
import { getCombinedCredits, getPerson } from '@/features/person/server';
import { PersonDetails } from '@/features/person/server';
import { PersonFollowButton } from '@/features/person-follow';
import { getPersonFollowState } from '@/features/person-follow/server';
import { notFound } from 'next/navigation';
import type { PersonDetailsPageProps } from '@/features/person';

const PersonDetailsPage = async ({ params }: PersonDetailsPageProps) => {
  const { id } = await params;
  const [person, combinedCredits] = await Promise.all([getPerson(id), getCombinedCredits(id)]);

  if (!person) {
    notFound();
  }

  const session = await auth().catch(() => null);
  const viewerId = session?.user?.id ?? null;
  const following = viewerId ? await getPersonFollowState(viewerId, person.id) : false;

  const followAction = viewerId ? (
    <PersonFollowButton
      person={{
        tmdbId: person.id,
        name: person.name,
        profilePath: person.profilePath || null,
        department: person.knownForDepartment || null,
      }}
      initialFollowing={following}
    />
  ) : null;

  return (
    <PersonDetails
      person={person}
      combinedCredits={combinedCredits}
      followAction={followAction}
    />
  );
};

export default PersonDetailsPage;
