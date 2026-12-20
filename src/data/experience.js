// Each path has a floating introduction, followed by its own ordered roles.
// Colour changes affect the materials only. The same spheres stay on the floor.
export const paths = [
  {
    name: 'Professional',
    color: 'blue',
    roles: [
      {
        title: 'KPMG', color: 'red',
        position: 'AI Team Intern',
        dates: 'Jun 2025 – Aug 2025',
        skills: ['React', 'Node.js', 'Azure OpenAI', 'Cosmos DB'],
        details: [
          ['AI workflows', 'I integrated Azure OpenAI into React and Node.js applications and built multi-agent RAG systems that routed requests to the right agent.'],
          ['Data tools', 'I shipped a tool that converted CSV and Excel files into SQL and saved AI-generated descriptions and insights in Cosmos DB.'],
          ['Production delivery', 'I reduced latency with token-aware prompts, streaming, caching and model selection. I also scoped requirements with business analysts, wrote design docs and led stakeholder demos.']
        ]
      },
      {
        title: 'Batelco', color: 'orange',
        position: 'Summer Intern',
        dates: 'Jun 2023 – Aug 2023',
        stat: ['−15%', 'support-ticket backlog'],
        skills: ['Agile', 'DevOps', 'SQL'],
        details: [
          ['Software engineering', 'I worked alongside the software engineering team to build application features at Bahrain’s leading telecoms provider.'],
          ['Team delivery', 'I used Agile and DevOps practices to coordinate work across teams and take features through to production.'],
          ['Database support', 'I handled support tickets for Batelco’s internal database systems, which served 1M+ subscribers.']
        ]
      }
    ]
  },
  {
    name: 'Leadership',
    color: 'yellow',
    roles: [
      {
        title: 'Engagement lead', color: 'purple',
        position: 'Executive Student Engagement Associate',
        organisation: 'King’s Business School · Joint Honours',
        dates: 'Sep 2024 – May 2025',
        stat: ['75', 'first-years mentored by my team'],
        skills: ['Team leadership', 'Mentoring', 'Stakeholder pitches'],
        details: [
          ['Leading the team', 'I led second- and third-year associates supporting new students studying Computer Science, Maths or Languages with Management.'],
          ['Mentoring', 'I personally mentored 6–7 first-years in regular one-to-ones on academics, study habits and life at King’s. I ran workshops breaking down difficult concepts in their modules.'],
          ['Building community', 'I pitched initiatives to faculty through demos and presentations, secured funding and ran events that brought Joint Honours students together.']
        ]
      },
      {
        title: 'Student rep', color: 'green',
        position: 'Student Representative, Informatics',
        organisation: 'King’s College London',
        dates: 'Sep 2023 – May 2025',
        stat: ['200+', 'students represented over two years'],
        skills: ['Advocacy', 'Faculty liaison', 'Elected twice'],
        details: [
          ['Student feedback', 'Elected two years running, I regularly gathered feedback from across the cohort and identified recurring concerns for faculty to address.'],
          ['Advocacy', 'I took those concerns into faculty meetings and pushed for fairer, more inclusive decisions about projects, modules and deadlines.'],
          ['Individual support', 'I followed up on individual concerns, connected students to support at King’s and escalated gaps in provision to help make Informatics a more inclusive community.']
        ]
      },
      {
        title: 'PhD mentee', color: 'yellow',
        position: 'Informatics PhD Mentorship Scheme',
        organisation: 'King’s College London',
        dates: 'Jan 2024 – Mar 2024',
        skills: ['HCI', 'Research', 'Presenting'],
        details: [
          ['Research shadowing', 'I shadowed a PhD researcher in Human–Computer Interaction (HCI) to see how doctoral research works day to day.'],
          ['Independent study', 'I brought my own HCI research to each meeting and used my mentor’s feedback to refine the questions I explored next.'],
          ['Final presentation', 'I presented what I’d learned to the full cohort of PhD mentors and mentees at the end of the programme.']
        ]
      }
    ]
  }
];
