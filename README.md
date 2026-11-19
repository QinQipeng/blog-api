# Blog API README

## Development Log

### (2026/11/13)

Decided the that the Blog-API application should support at least the following functionality:

* User should be able to create post and save it as draft and publish later on, or publish directly
* User should be able to leave comments on other's posts. They can later on access, edit or delete their own comments but no others'
* However, for the commments left on users' own post, users have the right to delete them

Creating basic CRUD models for comment and post.

- wrote "getUserByAttr" support fetch user by either email, username, or id, thus avoiding writing repetitive methods that fulfill similar functionality

### (2026/11/14)

Tests for the following functionalities:

* [X]  Register user where the restriction should be in effective
  * [X]  Test username
  * [X]  Test email
  * [X]  Test password (should save as hash)
* [X]  Login back with the created account; both email or username should work
* [X]  Recreate existing account using email or username should be prohibited
* [X]  Browsee other's account info (use either uuid or username)
* [X]  Updating its own account profile (username, email, password)
  * [X]  Prohibiting editing other's account
  * [X]  Prohibiting changing to an email or username already in use
* [X]  Deleting own account
  * [X]  Deleting own account is prohibited

* Append: It was decided that the password verification logic should be lifted to the /login route controller; previously it turned out that passport jwt strategy should only deal with deserialization from jwt payload, no more than that.

### (2026/11/16)

Scribbled an initial implementation for the post controllers corresponding to each endpoint route. The following functionalities are yet to check:

* [X]  User can get all posts or filter by title.
* [X]  User can inspect a particular post to see all of its content (description, comments, etc).
* [X]  User can create a post that is initial in draft status.
* [X]  User can choose to publish a draft post later on.
* [X]  A draft post can only be viewed by its owner, should not be accessible by others
* [X]  User can modify the content of their own posts (title, description), but not others.
* [X]  User can delete their own posts regardless of the post status, but not others.

### (2026/11/18)

Implementing initial controllers for comment routes. Their behavior are expected as followings:

* [X]  An authenticated user should be able to comment on any post that is in public.
* [X]  A user can only edit their own comments
* [X]  A user can delete their own comments or those under their posts
