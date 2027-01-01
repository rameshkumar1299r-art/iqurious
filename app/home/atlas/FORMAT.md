# Atlas format: one plain text file per field, `atlas/<field-id>.txt`

```
field: statistics
name: Statistics
group: Mathematics and computing
about: Learn from data when chance is in the way.          (one plain sentence, at most 16 words)
near: mathematics, machine-learning, economics            (ids of neighbouring fields)

## First steps | what a school leaver needs             (4 to 7 stages: school level → first year → … → research)

@ prob | Probability | Reason exactly about chance.        (id | title, 1-4 words | what you can do afterwards, ≤ 14 words)
needs: calculus, mathematics/linear-algebra                (ids in this file, or field/id in another; empty line omitted if none)
topics: random variables; expectation; Bayes; law of large numbers      (4 to 10, in teaching order)
hours: 120                                                 (honest study hours, exercises included)
* Introduction to Probability | Joseph K. Blitzstein, Jessica Hwang | 2nd ed., 2019 | main | Harvard Stat 110 | https://…
* Probability and Random Processes | Geoffrey Grimmett, David Stirzaker | 4th ed., 2020 | next | |
```

Book line: `* title | authors | edition, year | role | course | link`
- role: `main` (start here, exactly one per node), `easier`, `next` (deeper), `problems`, `classic`, `free` (legally free online from its author or publisher).
- course + link: only when you opened a page that says that course uses or recommends that book. The link is that page. Otherwise leave both empty. Never guess a course.
- For `free`, the link is the author's or publisher's own page, with course empty if none.
- 2 to 5 books per node. Only real books you are sure exist, with the right authors.
```
