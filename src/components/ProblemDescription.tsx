import { parseProblemDescription } from '../lib/description'

interface ProblemDescriptionProps {
  description: string
}

export default function ProblemDescription({ description }: ProblemDescriptionProps) {
  const blocks = parseProblemDescription(description)

  if (blocks.length === 0) {
    return (
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)', lineHeight: 1.8 }}>
        {description}
      </p>
    )
  }

  return (
    <div className="problem-description">
      {blocks.map((block, index) => {
        const isLast = index === blocks.length - 1

        if (block.type === 'heading') {
          return (
            <h3
              key={index}
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--color-primary)',
                margin: index === 0 ? '0 0 0.45rem' : '1.1rem 0 0.45rem',
              }}
            >
              {block.text}
            </h3>
          )
        }

        if (block.type === 'list') {
          return (
            <ul
              key={index}
              style={{
                margin: isLast ? 0 : '0 0 0.85rem',
                paddingLeft: '1.2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.38rem',
                color: 'var(--color-text)',
              }}
            >
              {block.items.map((item, itemIndex) => (
                <li
                  key={itemIndex}
                  style={{
                    fontSize: 'var(--text-sm)',
                    lineHeight: 1.7,
                    marginLeft: item.nested ? '1rem' : 0,
                  }}
                >
                  {item.text}
                </li>
              ))}
            </ul>
          )
        }

        return (
          <p
            key={index}
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-text)',
              lineHeight: 1.8,
              margin: isLast ? 0 : '0 0 0.85rem',
            }}
          >
            {block.text}
          </p>
        )
      })}
    </div>
  )
}
