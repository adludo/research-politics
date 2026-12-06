CREATE SCHEMA legislative_votes;

CREATE TABLE legislative_votes.terms (
    term_id text PRIMARY KEY,
    jurisdiction text NOT NULL,
    election_on date NOT NULL,
    parliament_number integer NOT NULL,
    checked_on date NOT NULL,
    legislation_path text NOT NULL,
    notes jsonb NOT NULL CHECK (jsonb_typeof(notes) = 'array'),
    UNIQUE (jurisdiction, election_on)
);

CREATE TABLE legislative_votes.sources (
    term_id text NOT NULL REFERENCES legislative_votes.terms,
    source_id text NOT NULL,
    title text NOT NULL,
    url text,
    path text,
    PRIMARY KEY (term_id, source_id),
    CHECK (url IS NOT NULL OR path IS NOT NULL)
);

CREATE TABLE legislative_votes.members (
    term_id text NOT NULL REFERENCES legislative_votes.terms,
    member_id text NOT NULL,
    member_key integer NOT NULL CHECK (member_key > 0),
    name text NOT NULL,
    chamber text NOT NULL,
    party_affiliations jsonb NOT NULL CHECK (
        jsonb_typeof(party_affiliations) = 'array' AND party_affiliations <> '[]'::jsonb
    ),
    PRIMARY KEY (term_id, member_id),
    UNIQUE (term_id, member_key)
);

CREATE TABLE legislative_votes.roll_calls (
    term_id text NOT NULL REFERENCES legislative_votes.terms,
    roll_call_id text NOT NULL,
    PRIMARY KEY (term_id, roll_call_id)
);

CREATE TABLE legislative_votes.votes (
    term_id text NOT NULL,
    roll_call_id text NOT NULL,
    member_id text NOT NULL,
    vote text NOT NULL CHECK (vote IN ('aye', 'no')),
    PRIMARY KEY (term_id, roll_call_id, member_id),
    FOREIGN KEY (term_id, roll_call_id) REFERENCES legislative_votes.roll_calls,
    FOREIGN KEY (term_id, member_id) REFERENCES legislative_votes.members
);

CREATE INDEX votes_by_member ON legislative_votes.votes (term_id, member_id);

CREATE TABLE legislative_votes.divisions (
    term_id text NOT NULL,
    division_id text NOT NULL,
    chamber text NOT NULL,
    sitting_on date NOT NULL,
    page integer NOT NULL CHECK (page > 0),
    stage text NOT NULL,
    outcome text NOT NULL,
    roll_call_id text NOT NULL,
    motion text,
    PRIMARY KEY (term_id, division_id),
    FOREIGN KEY (term_id, chamber) REFERENCES legislative_votes.sources,
    FOREIGN KEY (term_id, roll_call_id) REFERENCES legislative_votes.roll_calls
);

CREATE TABLE legislative_votes.act_passages (
    term_id text NOT NULL,
    act_id text NOT NULL,
    chamber text NOT NULL,
    sitting_on date NOT NULL,
    page integer NOT NULL CHECK (page > 0),
    PRIMARY KEY (term_id, act_id, chamber),
    FOREIGN KEY (term_id, chamber) REFERENCES legislative_votes.sources
);

CREATE TABLE legislative_votes.act_divisions (
    term_id text NOT NULL,
    act_id text NOT NULL,
    division_id text NOT NULL,
    position integer NOT NULL CHECK (position > 0),
    is_passage boolean NOT NULL,
    PRIMARY KEY (term_id, act_id, division_id),
    UNIQUE (term_id, act_id, position),
    FOREIGN KEY (term_id, division_id) REFERENCES legislative_votes.divisions
);

CREATE INDEX act_divisions_by_division ON legislative_votes.act_divisions (term_id, division_id);
