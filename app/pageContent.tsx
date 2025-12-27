import { motion } from 'framer-motion';
import { NavSelection } from './enums';

const SectionWrapper = ({ selection }: { selection: NavSelection }) => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <motion.div variants={item}>
        {selection === NavSelection.ABOUT && <AboutContent />}
        {selection === NavSelection.PROJECTS && <ProjectsContent />}
        {selection === NavSelection.PORTFOLIO && <PortfolioContent />}
      </motion.div>
    </motion.div>
  );
};

const AboutContent = () => (
  <div className="space-y-6 text-left max-w-2xl">
    <h3 className="text-2xl font-semibold">Who I Am</h3>
    {/* <p>I'm a designer and developer focused on creating fluid, motion-driven interfaces.</p> */}
    I am a skilled designer and developer focused on creating impactful, user
    friendly applications. I have a passion for the responsible and effective
    use of AI, with a deep professional and academic background in the
    application of AI to all domains.
    <div className="grid grid-cols-2 gap-4 pt-4">
      <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
        <h4 className="font-bold">Experience</h4>
        <p className="text-sm opacity-60">3+ Years in Software Engineering</p>
      </div>
      <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
        <h4 className="font-bold">Location</h4>
        <p className="text-sm opacity-60">Sunnyvale, CA</p>
      </div>
    </div>
  </div>
);

const ProjectsContent = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
    {[1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="aspect-video bg-white/10 rounded-3xl flex items-center justify-center border border-white/10 hover:bg-white/20 transition-colors cursor-pointer"
      >
        <span className="font-medium opacity-40">Project {i} Case Study</span>
      </div>
    ))}
  </div>
);

const PortfolioContent = () => (
  <div className="space-y-8 w-full max-w-3xl">
    <div className="flex justify-between items-end border-b border-black/10 pb-4">
      <h3 className="text-4xl font-light">Selected Works</h3>
      <span className="text-sm">2023—2025</span>
    </div>
    <ul className="text-left space-y-4">
      {['Brand Identity', 'Motion Graphics', 'Web Architecture'].map((item) => (
        <li
          key={item}
          className="text-2xl hover:translate-x-2 transition-transform cursor-pointer"
        >
          → {item}
        </li>
      ))}
    </ul>
  </div>
);

export { SectionWrapper };
