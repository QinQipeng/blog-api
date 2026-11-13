# Blog API README

## Development Log

**(2026/11/13)**

Decided the that the Blog-API application should support at least the following functionality:

* User should be able to create post and save it as draft and publish later on, or publish directly
* User should be able to leave comments on other's posts. They can later on access, edit or delete their own comments but no others'
* However, for the commments left on users' own post, users have the right to delete them

Creating basic CRUD models for comment and post.

- wrote "getUserByAttr" support fetch user by either email, username, or id, thus avoiding writing repetitive methods that fulfill similar functionality
