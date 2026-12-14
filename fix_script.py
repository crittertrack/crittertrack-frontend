import sys

# Read the original file
with open('c:/Projects/crittertrack-frontend/src/MorningstarPage.jsx', 'r', encoding='utf8') as f:
    content = f.read()

# Replace the broken dangerouslySetInnerHTML block with proper JSX
old_block = '''            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p dangerouslySetInnerHTML{{ __html: ````<div className="bg-white p-6 rounded border border-gray-300 dark:border-dark-border max-w-2xl mx-auto">
                        <div className="bg-white p-6 rounded border border-gray-300 dark:border-dark-border">
                          <p>
                          Welcome to Mousery Morningstar, a small-scale mousery in the Netherlands dedicated to the breeding and keeping of fancy mice.
                        </p>
                    <p>
                        My passion lies in exploring the beautiful variety of coat colours, patterns and genetics while prioritising health, temperament and responsible breeding. Every mouse is raised with care and attention, with the aim of producing healthy, well-socialised animals with wonderful personalities.
                    </p>
                    <p>
                        Here, you'll find information about my mice, breeding lines, planned litters and available youngsters, as well as a little insight into the work and passion behind the mousery.
                    </p>
                    <p>
                        Whether you're a fellow mouse enthusiast, a fellow breeder or simply curious about these wonderful little animals, you're very welcome here!
                    </p>
                        Thank you for visiting Mousery Morningstar!
                      </div>
                    </p>
                ` }}
            </div>'''

new_block = '''            <div className="w-full max-w-2xl text-gray-700 dark:text-dark-text-secondary leading-relaxed">
                <p>Welcome to Mousery Morningstar, a small-scale mousery in the Netherlands dedicated to the breeding and keeping of fancy mice.</p>
                <p>My passion lies in exploring the beautiful variety of coat colours, patterns and genetics while prioritising health, temperament and responsible breeding. Every mouse is raised with care and attention, with the aim of producing healthy, well-socialised animals with wonderful personalities.</p>
                <p>Here, you'll find information about my mice, breeding lines, planned litters and available youngsters, as well as a little insight into the work and passion behind the mousery.</p>
                <p>Whether you're a fellow mouse enthusiast, a fellow breeder or simply curious about these wonderful little animals, you're very welcome here!</p>
                <p>Thank you for visiting Mousery Morningstar!</p>
            </div>'''

if old_block in content:
    new_content = content.replace(old_block, new_block)
    with open('c:/Projects/crittertrack-frontend/src/MorningstarPage.jsx', 'w', encoding='utf8') as f:
        f.write(new_content)
    print('File replaced successfully')
else:
    print('Old block not found - trying alternative match')
    # Try a simpler match
    old_simple = '<p dangerouslySetInnerHTML{{ __html: ```<div className="bg-white p-6 rounded border border-gray-300 dark:border-dark-border max-w-2xl mx-auto">'
    if old_simple in content:
        print('Found simpler match')
    else:
        print('Simpler match not found either')