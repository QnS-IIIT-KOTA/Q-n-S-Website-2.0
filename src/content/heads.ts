// Heads roster (spec §5.5). This is the ONLY file to edit when the team changes.
// - `placeholder: true` renders a "To be announced" seat.
// - `tbc: true` marks a role the club still has to confirm (shown as "Member" until set).
// - `photo` is a key into assets.gen.ts; omit it to show an initials monogram.

export type Team =
  | 'Coordinators'
  | 'Design Team'
  | 'Content Team'
  | 'Photography & Editing Team'
  | 'Social Media Team';

export type Person = {
  name: string;
  role: string;
  photo?: string;
  placeholder?: boolean;
  tbc?: boolean;
};

export type TeamGroup = { team: Team; members: Person[] };

const tba = (role: string): Person => ({ name: 'To be announced', role, placeholder: true });
const member = (name: string, photo: string): Person => ({ name, role: 'Member', photo: `team/${photo}`, tbc: true });

export const heads: TeamGroup[] = [
  {
    team: 'Coordinators',
    members: [
      { name: 'Parijat Biswas', role: 'Coordinator', photo: 'team/parijat-biswas' },
      { name: 'Rohit', role: 'Co-Coordinator', photo: 'team/rohit' },
    ],
  },
  {
    team: 'Design Team',
    members: [
      tba('Design Lead'),
      tba('Design Advisor'),
      member('Aditya Kumar', 'aditya-kumar'),
      member('Shrine Singh', 'shrine-singh'),
      member('Laxmi Maheshwari', 'laxmi-maheshwari'),
      member('Rupender Sharma', 'rupender-sharma'),
      member('Divyanshi Jain', 'divyanshi-jain'),
      member('Vanshika', 'vanshika'),
      member('Pankhuri Agarwal', 'pankhuri-agarwal'),
      member('Prashant Kumar', 'prashant-kumar'),
      member('Vansh Jain', 'vansh-jain'),
    ],
  },
  {
    team: 'Content Team',
    members: [
      tba('Content Lead'),
      tba('Content Advisor'),
      member('Urmila', 'urmila'),
      member('Atal Vishwas Verma', 'atal-vishwas-verma'),
      member('Prince Kumar', 'prince-kumar'),
      member('Akshita Singh', 'akshita-singh'),
      member('Divyansha Yadav', 'divyansha-yadav'),
      member('Shruti Chauhan', 'shruti-chauhan'),
      member('Vasudev Kumawat', 'vasudev-kumawat'),
      member('Ayushman Singh Shekhawat', 'ayushman-singh-shekhawat'),
      member('Harsh Raj Singh Rathore', 'harsh-raj-singh-rathore'),
    ],
  },
  {
    team: 'Photography & Editing Team',
    members: [
      tba('Photography & Editing Lead'),
      tba('Photography & Editing Advisor'),
      member('Gopal Regar', 'gopal-regar'),
      member('Kartik Kumar', 'kartik-kumar'),
      member('Manan Varyani', 'manan-varyani'),
    ],
  },
  {
    team: 'Social Media Team',
    members: [tba('Social Media Lead'), member('Meghraj Soni', 'meghraj-soni')],
  },
];
