### Fixed

- Work in a channel now continues by itself after a provider limit. When the plan limit, the credits
  or the request rate of a model end the turn, or the provider is overloaded, OpenBot moves the work
  to the next model and keeps the steps that are done. When no model can take it, the work waits and
  starts again by itself. Before, the work stopped and you had to start it again.
- A model move that fails is tried again, with a limit. Before, a model profile that changed models
  at a usage threshold could fail with an empty message while work was in the queue, and the work
  then started on the model that had almost no usage left.
- A channel request now continues when the lead agent reaches a limit while it assigns work. Before,
  the request paused.
- A new instruction that you send at the moment when a task reaches a limit is kept. Before, the task
  failed.