import {
  AUTHOR,
  type ArticleSource,
  code,
  diagram,
  note,
  ol,
  p,
  ref,
  section,
  ul,
} from "../authoring";

export const juniorDeveloper: ArticleSource = {
  slug: "top-10-things-i-would-do-if-i-were-starting-again-as-a-junior-developer",
  title: "Starting Again as a Junior Developer",
  subtitle:
    "Ten habits I would build first if I were starting out today: fewer tutorials, more finished systems, and a real grip on HTTP, git and debugging.",
  excerpt:
    "Ten habits for a junior developer: trace one request end to end, learn git well enough to bisect, debug from evidence and finish small systems on purpose.",
  publishedAt: "2026-02-04",
  updatedAt: "2026-12-04",
  ...AUTHOR,
  category: "Field Notes",
  noteType: "Field Notes",
  tags: ["Junior Developers", "Fundamentals", "Git", "Debugging", "Careers"],
  featured: true,
  related: [
    "how-to-debug-a-production-incident-without-guessing",
    "how-to-use-ai-tools-in-a-software-workflow-without-losing-engineering-judgment",
    "how-to-set-up-a-practical-ci-pipeline-that-catches-regressions-early",
  ],
  readMore: [
    ref("MDN: An overview of HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview"),
    ref("Pro Git (free book)", "https://git-scm.com/book/en/v2"),
    ref("git-bisect documentation", "https://git-scm.com/docs/git-bisect"),
    ref("MDN: Learn web development", "https://developer.mozilla.org/en-US/docs/Learn_web_development"),
    ref("freeCodeCamp curriculum", "https://www.freecodecamp.org/learn"),
    ref("OWASP Top 10", "https://owasp.org/projects/top-ten"),
  ],
  sections: [
    section(
      "why-this-list",
      "Why I would start differently",
      p(
        "My first role combined systems administration with development, the next was frontend work, and the path since has run through mobile, payments, delivery leadership and now application security. Looking back over that decade, the skills that kept paying off were rarely the frameworks I was excited about at the time. They were the plain ones: knowing what a request does, reading a stack trace calmly, using git without fear, and finishing things.",
      ),
      p(
        "This is the list I would hand to myself on day one. It is ordered roughly by how early each habit pays back, not by importance. None of it requires a particular stack.",
      ),
    ),
    section(
      "one-stack",
      "1. Pick one stack and stay long enough to get bored",
      p(
        "The easiest trap for a new developer is the tutorial loop: a new course every week, each one ending just before anything gets hard. Exposure feels like progress because the vocabulary grows. But being able to name five frameworks is not the same as being able to fix a failing form submission in one of them.",
      ),
      p(
        "Choose one language, one frontend or mobile framework and one database, and stay with them for months. The point at which a stack starts to feel boring is the point at which you have stopped fighting the tool and started thinking about the problem. That is where most of the learning in a job happens.",
      ),
    ),
    section(
      "trace-a-request",
      "2. Trace one request from the click to the database and back",
      p(
        "Most bugs a junior developer meets live in the gaps between layers: the form sends a field the API does not expect, the API returns an error the screen ignores, or the database rejects a value the client happily accepted. You cannot reason about those gaps until you have followed one request all the way through.",
      ),
      diagram({
        label: "One request, end to end",
        description:
          "A click becomes an HTTP request. The browser sends it to the server, the server validates it, the database stores it, and the response travels back to the browser, which updates the screen. Each hop is a place where a bug can hide and a place you can observe.",
        mermaid: `
sequenceDiagram
    participant UI as Browser
    participant API as Server
    participant DB as Database
    UI->>API: POST /orders (JSON body)
    API->>API: Validate input
    API->>DB: INSERT order
    DB-->>API: Row id
    API-->>UI: 201 Created + JSON
    UI->>UI: Update the screen`,
        nodes: [
          "The browser sends POST /orders with a JSON body.",
          "The server validates the input.",
          "The server inserts the order into the database and gets back a row id.",
          "The server answers 201 Created with JSON.",
          "The browser updates the screen.",
        ],
      }),
      p(
        "Do it with the browser's network tab open and the server logs visible. Read the method, the status code, the request and response bodies and the headers. Then do the same for a request that fails. The MDN overview of HTTP is short enough to read in an afternoon and covers most of what you will see.",
      ),
    ),
    section(
      "git",
      "3. Learn git past add, commit and push",
      p(
        "Git is the tool you will use every working day for the rest of your career, and most people learn just enough to stay out of trouble. Spend a week on it properly. Know what a commit, a branch and a merge actually are. Know how to read `git log` and `git diff`, undo a local change, and recover from a bad rebase with `git reflog`.",
      ),
      p(
        "Then learn `git bisect`. When something worked last week and fails today, bisect does a binary search through the history and finds the commit that broke it. It turns a vague regression into a specific diff.",
      ),
      code(
        "bash",
        "Illustrative example: finding the commit that broke a form",
        `
git bisect start
git bisect bad                 # the current commit is broken
git bisect good v1.4.0         # this release was fine
# git checks out a commit halfway between. Test it, then:
git bisect good                # or: git bisect bad
# ...repeat until git names the first bad commit
git bisect reset               # return to where you started`,
      ),
    ),
    section(
      "debugging",
      "4. Treat debugging as the main skill, not a detour",
      p(
        "Much of a working developer's time goes to understanding why something does not behave as expected. Debugging is the job, not an interruption to it. The habit that matters most is refusing to change code until you have a hypothesis that the evidence supports.",
      ),
      diagram({
        label: "A debugging loop that does not rely on luck",
        description:
          "Reproduce the problem, observe what actually happens, write down one hypothesis, change one thing, and verify. If the result does not confirm the hypothesis, go back to observing rather than trying another random change.",
        mermaid: `
flowchart TB
    A["Reproduce the symptom"] --> B["Observe: logs, network, state"]
    B --> C["Write one hypothesis"]
    C --> D["Change one thing"]
    D --> E{"Symptom gone and explained?"}
    E -- "Yes" --> F["Add a test, then fix"]
    E -- "No" --> B`,
        nodes: [
          "Reproduce the symptom.",
          "Observe logs, network traffic and state.",
          "Write down one hypothesis.",
          "Change one thing.",
          "If the symptom is gone and the change explains it, add a test and keep the fix.",
          "If not, go back to observing.",
        ],
      }),
      note(
        "Illustrative example",
        "A form shows a success message but the row never appears in the database. The network tab shows the API answered 422 with a message about the `amount` field, and the screen treated any response as success. Two bugs, both visible in a minute once you look at the request instead of the code.",
      ),
      p(
        "Write the symptom, the reproduction steps and what you checked in a scratch note as you go. It keeps you honest, and it is exactly what a senior colleague will ask for if you need help.",
      ),
    ),
    section(
      "finish-small-systems",
      "5. Finish small systems on purpose",
      p(
        "A finished small system teaches more than an unfinished large one. Pick something modest, such as a booking form or a personal expense tracker, and take it all the way: sign-in, input validation on the server, one database table, an error page, a deployment and a way to see logs.",
      ),
      p(
        "Each of those steps is where tutorials usually stop. Doing them once yourself is what turns \"I followed a course\" into \"I built and ran this\", which is also a much stronger thing to say in an interview.",
      ),
    ),
    section(
      "read-code",
      "6. Read more code than you write",
      p(
        "In a real job you will spend more time reading code than writing it. Practise on purpose. Pick an open source library you use and read how one feature works. Read your team's pull requests even when you are not a reviewer. Notice how experienced developers name things, split functions and handle errors.",
      ),
    ),
    section(
      "ask-well",
      "7. Ask questions in a way that gets good answers",
      p(
        "Asking for help early is a strength, but the shape of the question matters. A good question says what you are trying to do, what you expected, what happened instead, and what you have already tried. Half the time, writing that down answers it.",
      ),
      ul(
        "Bad: \"The login is broken, can you look?\"",
        "Better: \"Login returns 401 on staging for new accounts only. Existing accounts work. The token is issued, but the API rejects it. I checked the clock skew and the audience claim. Could the new signing key not be deployed to staging yet?\"",
      ),
    ),
    section(
      "tests",
      "8. Write tests for the bug before the fix",
      p(
        "When you find a bug, write a test that fails because of it, then make it pass. This proves you understood the cause, stops the bug returning, and slowly teaches you which kinds of tests are worth writing. It is also the least intimidating way into a codebase's test suite.",
      ),
    ),
    section(
      "security-basics",
      "9. Learn the security basics early",
      p(
        "Security is not a specialism you can postpone. Most serious vulnerabilities in web applications come from ordinary code: missing authorisation checks, trusting input, leaking secrets into logs or repositories. Read the OWASP Top 10 once a year and ask of every endpoint you write: who is allowed to call this, and what happens if the input is hostile?",
      ),
      ul(
        "Validate input on the server, even if the client already does.",
        "Check that the signed-in user may act on the specific record, not just that they are signed in.",
        "Never commit secrets. Use environment variables or a secrets manager, and rotate anything that leaks.",
      ),
    ),
    section(
      "write-it-down",
      "10. Write down what you learn",
      p(
        "Keep a running file of things you figured out: commands, error messages and their causes, decisions and why they were made. It becomes your own reference, it helps you explain your work in reviews and interviews, and it is the habit that eventually turns into documentation your team values.",
      ),
    ),
    section(
      "takeaways",
      "What to do this month",
      ol(
        "Choose one stack and stop browsing for new courses.",
        "Trace one request end to end with the network tab and server logs open.",
        "Spend a week on git, including `git bisect` and `git reflog`.",
        "Debug the next bug with a written hypothesis before changing code.",
        "Ship one small, complete system with validation, an error path and a deployment.",
      ),
      p(
        "Depth in the basics compounds. Every framework you learn later sits on top of HTTP, git, data and debugging, and you will learn each one faster because of it. For a fuller version of the debugging habit under pressure, see [debugging production without guessing](/articles/how-to-debug-a-production-incident-without-guessing).",
      ),
    ),
  ],
};
