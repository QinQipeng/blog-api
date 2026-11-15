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
