 export const examplePost = {
  id: '1',
  title: 'My First Post',
  note: 'A memorable trip.',
  createdAt: '2026-11-24T18:15:00+07:00',
  image: require('../../assets/images/feriefoto.jpg'),
  placeName: 'Koh Samui, Thailand',
};


export const exampleUsers = [
  { id: 'user-1', name: 'Ida' },
  { id: 'user-2', name: 'Bo' },
];

export const exampleUserPosts = [
  {
    ...examplePost,
    id: 'post-ida-1',
    authorId: 'user-1',
    title: 'Idas tur til Ko Samui',
  },
];
