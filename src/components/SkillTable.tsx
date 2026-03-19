import type { Skill } from '../types';
import { fmtNum, fmtDate } from '../lib/format';

interface Props {
  skills: Skill[];
  showDate?: boolean;
  startRank?: number;
}

export default function SkillTable({ skills, showDate = false, startRank = 1 }: Props) {
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-[#8b949e] border-b border-[#21262d]">
          <th className="px-4 py-2 text-left font-normal w-8">#</th>
          <th className="px-3 py-2 text-left font-normal">Skill</th>
          <th className="px-3 py-2 text-left font-normal hidden sm:table-cell">Owner</th>
          <th className="px-3 py-2 text-right font-normal">Downloads</th>
          <th className="px-3 py-2 text-right font-normal">Stars</th>
          <th className="px-3 py-2 text-center font-normal w-8">Cert</th>
          {showDate && <th className="px-3 py-2 text-right font-normal">Added</th>}
        </tr>
      </thead>
      <tbody>
        {skills.map((skill, i) => (
          <tr
            key={skill.slug}
            className="border-t border-[#21262d] hover:bg-white/[0.03] transition-colors"
          >
            <td className="px-4 py-2 text-[#8b949e] w-8">{startRank + i}</td>
            <td className="px-3 py-2 max-w-0">
              <a
                href={skill.clawhub_url}
                target="_blank"
                rel="noreferrer"
                className="text-[#58a6ff] hover:text-[#ff7b54] transition-colors truncate block"
              >
                {skill.display_name}
              </a>
              <div className="text-[#8b949e] truncate text-[10px]">{skill.summary}</div>
            </td>
            <td className="px-3 py-2 text-[#8b949e] hidden sm:table-cell">{skill.owner_handle}</td>
            <td className="px-3 py-2 text-right text-[#e6edf3]">{fmtNum(skill.downloads)}</td>
            <td className="px-3 py-2 text-right text-[#d29922]">{fmtNum(skill.stars)}</td>
            <td className="px-3 py-2 text-center">
              {skill.is_certified && <span className="text-[#3fb950]">&#x2713;</span>}
            </td>
            {showDate && (
              <td className="px-3 py-2 text-right text-[#8b949e]">{fmtDate(skill.created_at ?? '')}</td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
